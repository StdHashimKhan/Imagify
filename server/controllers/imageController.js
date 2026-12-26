import userModel from '../models/userModel.js'

const CLIPDROP_ENDPOINT = 'https://clipdrop-api.co/text-to-image/v1'
const MAX_PROMPT_LENGTH = 500
const PROVIDER_TIMEOUT_MS = 30000

const isValidPng = (buffer) => {
  if (!buffer || buffer.length < 8) return false
  return (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  )
}

const refundCredit = async (userId) => {
  try {
    const updated = await userModel.findByIdAndUpdate(
      userId,
      { $inc: { credits: 1 } },
      { returnDocument: 'after' }
    )
    return updated?.credits
  } catch {
    return undefined
  }
}

export const generateImage = async (req, res) => {
  const rawPrompt = req.body?.prompt

  if (typeof rawPrompt !== 'string' || !rawPrompt.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Please enter a text prompt.',
    })
  }

  const trimmedPrompt = rawPrompt.trim()
  if (trimmedPrompt.length > MAX_PROMPT_LENGTH) {
    return res.status(400).json({
      success: false,
      message: `Prompt cannot exceed ${MAX_PROMPT_LENGTH} characters.`,
    })
  }

  const apiKey = process.env.CLIPDROP_API_KEY?.trim()
  if (!apiKey || apiKey === 'your_clipdrop_api_key') {
    return res.status(503).json({
      success: false,
      message: 'Image generation service is not configured yet.',
    })
  }

  // Atomically reserve 1 credit to prevent concurrent overspending or negative balances.
  const reservedUser = await userModel.findOneAndUpdate(
    { _id: req.user._id, credits: { $gte: 1 } },
    { $inc: { credits: -1 } },
    { returnDocument: 'after' }
  )

  if (!reservedUser) {
    return res.status(402).json({
      success: false,
      message: 'Insufficient credits. Please purchase more credits to generate images.',
      credits: 0,
    })
  }

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), PROVIDER_TIMEOUT_MS)

  try {
    const formData = new FormData()
    formData.append('prompt', trimmedPrompt)

    const response = await fetch(CLIPDROP_ENDPOINT, {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
      },
      body: formData,
      signal: controller.signal,
    })

    if (!response.ok) {
      const refundedCredits = await refundCredit(req.user._id)

      if (response.status === 401 || response.status === 403) {
        return res.status(502).json({
          success: false,
          message: 'Image provider authentication failed.',
          credits: refundedCredits,
        })
      }
      if (response.status === 402) {
        return res.status(502).json({
          success: false,
          message: 'Image provider credits are exhausted.',
          credits: refundedCredits,
        })
      }
      if (response.status === 429) {
        return res.status(429).json({
          success: false,
          message: 'Image provider rate limit reached. Please try again shortly.',
          credits: refundedCredits,
        })
      }

      return res.status(502).json({
        success: false,
        message: 'Image generation failed. Your credit has been refunded.',
        credits: refundedCredits,
      })
    }

    const contentType = response.headers.get('content-type') || ''
    const arrayBuffer = await response.arrayBuffer()
    const imageBuffer = Buffer.from(arrayBuffer)

    if (!contentType.includes('image/png') || !isValidPng(imageBuffer)) {
      const refundedCredits = await refundCredit(req.user._id)
      return res.status(502).json({
        success: false,
        message: 'Received an invalid image response. Your credit has been refunded.',
        credits: refundedCredits,
      })
    }

    const base64Image = imageBuffer.toString('base64')
    const dataUrl = `data:image/png;base64,${base64Image}`

    return res.status(200).json({
      success: true,
      image: dataUrl,
      credits: reservedUser.credits,
    })
  } catch (error) {
    const refundedCredits = await refundCredit(req.user._id)

    if (error.name === 'AbortError') {
      return res.status(504).json({
        success: false,
        message: 'Image generation timed out. Your credit has been refunded.',
        credits: refundedCredits,
      })
    }

    return res.status(502).json({
      success: false,
      message: 'Unable to reach image generation provider. Your credit has been refunded.',
      credits: refundedCredits,
    })
  } finally {
    clearTimeout(timeoutId)
  }
}
