import userModel from '../models/userModel.js'

const CF_MODEL = '@cf/black-forest-labs/flux-1-schnell'
const MAX_PROMPT_LENGTH = 500
const PROVIDER_TIMEOUT_MS = 30000
const BASE64_REGEX = /^[A-Za-z0-9+/]+={0,2}$/

const getCloudflareEndpoint = (accountId) =>
  `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run/${CF_MODEL}`

const detectImageMimeType = (buffer) => {
  if (!buffer || buffer.length < 3) return null

  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return 'image/png'
  }

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg'
  }

  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp'
  }

  if (buffer.length >= 6) {
    const header = buffer.subarray(0, 6).toString('ascii')
    if (header === 'GIF87a' || header === 'GIF89a') {
      return 'image/gif'
    }
  }

  return null
}

const isValidImageBuffer = (buffer, mimeType) => {
  const detected = detectImageMimeType(buffer)
  if (detected) {
    if (mimeType === 'image/jpg' && detected === 'image/jpeg') return true
    return detected === mimeType
  }
  return Boolean(buffer && buffer.length >= 12 && mimeType.startsWith('image/'))
}

const decodeBase64Image = (rawBase64) => {
  if (typeof rawBase64 !== 'string') return null

  const stripped = rawBase64
    .trim()
    .replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '')
    .replace(/\s+/g, '')

  if (!stripped || stripped.length % 4 !== 0 || !BASE64_REGEX.test(stripped)) {
    return null
  }

  const buffer = Buffer.from(stripped, 'base64')
  const mimeType = detectImageMimeType(buffer)
  if (!mimeType) return null

  return { buffer, mimeType }
}

const logProviderFailure = (details) => {
  console.error('[Cloudflare AI Error]', JSON.stringify(details))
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
    console.error('[Credit Refund Failed]', { userId: String(userId) })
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

  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim()
  const apiToken = process.env.CLOUDFLARE_API_TOKEN?.trim()
  if (
    !accountId ||
    !apiToken ||
    accountId === 'your_cloudflare_account_id' ||
    apiToken === 'your_cloudflare_api_token'
  ) {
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
    const response = await fetch(getCloudflareEndpoint(accountId), {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt: trimmedPrompt }),
      signal: controller.signal,
    })

    if (!response.ok) {
      logProviderFailure({ status: response.status })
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
          message: 'Image provider allowance is exhausted.',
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

    const rawContentType = (response.headers.get('content-type') || '')
      .split(';')[0]
      .trim()
      .toLowerCase()

    let imageBuffer
    let resolvedMimeType

    if (rawContentType === 'application/json' || rawContentType.endsWith('+json')) {
      let payload
      try {
        payload = await response.json()
      } catch {
        logProviderFailure({ contentType: rawContentType, reason: 'invalid_json' })
        const refundedCredits = await refundCredit(req.user._id)
        return res.status(502).json({
          success: false,
          message: 'Received an invalid image response. Your credit has been refunded.',
          credits: refundedCredits,
        })
      }

      if (payload?.success !== true || typeof payload?.result?.image !== 'string') {
        logProviderFailure({
          contentType: rawContentType,
          success: Boolean(payload?.success),
          hasImage: Boolean(payload?.result?.image),
        })
        const refundedCredits = await refundCredit(req.user._id)
        return res.status(502).json({
          success: false,
          message: 'Received an invalid image response. Your credit has been refunded.',
          credits: refundedCredits,
        })
      }

      const decoded = decodeBase64Image(payload.result.image)
      if (!decoded) {
        logProviderFailure({
          contentType: rawContentType,
          reason: 'invalid_base64_or_magic_bytes',
        })
        const refundedCredits = await refundCredit(req.user._id)
        return res.status(502).json({
          success: false,
          message: 'Received an invalid image response. Your credit has been refunded.',
          credits: refundedCredits,
        })
      }

      imageBuffer = decoded.buffer
      resolvedMimeType = decoded.mimeType
    } else if (rawContentType.startsWith('image/')) {
      const arrayBuffer = await response.arrayBuffer()
      const candidateBuffer = Buffer.from(arrayBuffer)

      if (!isValidImageBuffer(candidateBuffer, rawContentType)) {
        logProviderFailure({
          contentType: rawContentType,
          reason: 'invalid_binary_image',
        })
        const refundedCredits = await refundCredit(req.user._id)
        return res.status(502).json({
          success: false,
          message: 'Received an invalid image response. Your credit has been refunded.',
          credits: refundedCredits,
        })
      }

      imageBuffer = candidateBuffer
      resolvedMimeType = rawContentType
    } else {
      logProviderFailure({
        contentType: rawContentType || 'missing',
        reason: 'unsupported_content_type',
      })
      const refundedCredits = await refundCredit(req.user._id)
      return res.status(502).json({
        success: false,
        message: 'Received an invalid image response. Your credit has been refunded.',
        credits: refundedCredits,
      })
    }

    const base64Image = imageBuffer.toString('base64')
    const dataUrl = `data:${resolvedMimeType};base64,${base64Image}`

    return res.status(200).json({
      success: true,
      image: dataUrl,
      credits: reservedUser.credits,
    })
  } catch (error) {
    logProviderFailure({
      name: error?.name,
      message: error?.message,
      code: error?.code,
      causeCode: error?.cause?.code,
      causeMessage: error?.cause?.message,
    })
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
