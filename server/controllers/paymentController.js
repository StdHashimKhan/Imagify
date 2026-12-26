import crypto from 'crypto'
import mongoose from 'mongoose'
import Safepay from '@sfpy/node-core'
import transactionModel from '../models/transactionModel.js'
import userModel from '../models/userModel.js'

const SAFEPAY_SANDBOX_HOST = 'https://sandbox.api.getsafepay.com'

export const PAYMENT_PLANS = {
  Basic: {
    id: 'Basic',
    price: 10,
    amountInCents: 1000,
    currency: 'USD',
    credits: 100,
  },
  Advanced: {
    id: 'Advanced',
    price: 50,
    amountInCents: 5000,
    currency: 'USD',
    credits: 500,
  },
  Business: {
    id: 'Business',
    price: 250,
    amountInCents: 25000,
    currency: 'USD',
    credits: 5000,
  },
}

const PAID_STATES = new Set([
  'TRACKER_ENDED',
  'TRACKER_COMPLETE',
  'COMPLETED',
  'PAID',
])

const FAILED_STATES = new Set([
  'TRACKER_CANCELLED',
  'TRACKER_EXPIRED',
  'TRACKER_FAILED',
  'CANCELLED',
  'EXPIRED',
  'FAILED',
])

let safepayFactory = (secretKey) =>
  new Safepay(secretKey, {
    authType: 'secret',
    host: SAFEPAY_SANDBOX_HOST,
  })

export const setSafepayFactory = (customFactory) => {
  safepayFactory = customFactory
}

const getSafepayClient = () => {
  const apiKey = process.env.SAFEPAY_API_KEY?.trim()
  const secretKey = process.env.SAFEPAY_SECRET_KEY?.trim()

  if (!apiKey || !secretKey) {
    return null
  }

  return {
    apiKey,
    client: safepayFactory(secretKey),
  }
}

const extractPaymentDetails = (reporterResponse) => {
  const data = reporterResponse?.data || reporterResponse || {}
  const trackerObj = data.tracker || data
  const state = (
    trackerObj?.state ||
    data?.state ||
    data?.status ||
    ''
  )
    .toString()
    .toUpperCase()

  const rawAmount =
    trackerObj?.amount ??
    data?.amount ??
    data?.payment_intent?.amount
  const amount =
    rawAmount !== undefined && rawAmount !== null ? Number(rawAmount) : undefined

  const currency = (
    trackerObj?.currency ||
    data?.currency ||
    data?.payment_intent?.currency ||
    ''
  )
    .toString()
    .toUpperCase()

  return { state, amount, currency }
}

const awardCreditsForPaidTransaction = async (tx, paymentDetails) => {
  if (tx.status === 'paid') {
    const user = await userModel.findById(tx.userId).select('credits').lean()
    return {
      ok: true,
      alreadyPaid: true,
      credits: user?.credits ?? 0,
    }
  }

  const expectedAmountInCents = Math.round(tx.amount * 100)

  if (
    paymentDetails.amount !== undefined &&
    paymentDetails.amount !== expectedAmountInCents
  ) {
    await transactionModel.findOneAndUpdate(
      { _id: tx._id, status: 'pending' },
      { $set: { status: 'failed' } }
    )
    return {
      ok: false,
      status: 400,
      message: 'Verified payment amount does not match the selected package.',
    }
  }

  if (paymentDetails.currency && paymentDetails.currency !== 'USD') {
    await transactionModel.findOneAndUpdate(
      { _id: tx._id, status: 'pending' },
      { $set: { status: 'failed' } }
    )
    return {
      ok: false,
      status: 400,
      message: 'Verified payment currency does not match USD.',
    }
  }

  const session = await mongoose.startSession()
  let outcome = null

  try {
    await session.withTransaction(async () => {
      const paidTx = await transactionModel.findOneAndUpdate(
        { _id: tx._id, status: 'pending' },
        { $set: { status: 'paid' } },
        { session, returnDocument: 'after' }
      )

      if (!paidTx) {
        const currentUser = await userModel
          .findById(tx.userId)
          .select('credits')
          .session(session)
          .lean()
        outcome = {
          ok: true,
          alreadyPaid: true,
          credits: currentUser?.credits ?? 0,
        }
        return
      }

      const updatedUser = await userModel.findByIdAndUpdate(
        tx.userId,
        { $inc: { credits: tx.credits } },
        { session, returnDocument: 'after' }
      )

      outcome = {
        ok: true,
        alreadyPaid: false,
        credits: updatedUser?.credits ?? 0,
      }
    })
  } finally {
    await session.endSession()
  }

  return outcome
}

const processFullRefundTransaction = async (tx, refundData) => {
  const expectedAmountInCents = Math.round(tx.amount * 100)
  const rawRefundAmount = refundData?.refund_amount ?? refundData?.amount
  const refundAmount =
    rawRefundAmount !== undefined && rawRefundAmount !== null
      ? Number(rawRefundAmount)
      : undefined
  const refundCurrency = (refundData?.currency || '').toString().toUpperCase()

  if (refundCurrency && refundCurrency !== 'USD') {
    console.warn('[Safepay Refund Flagged]', { reason: 'currency_mismatch' })
    return { ok: false, flagged: true }
  }

  // Policy: Only automatic full refunds (matching exact package amount) deduct credits.
  // Partial refunds are flagged without deducting all credits.
  if (refundAmount !== undefined && refundAmount !== expectedAmountInCents) {
    console.warn('[Safepay Partial Refund Flagged]', {
      reason: 'partial_or_mismatched_refund_amount',
      transactionId: tx._id,
      paymentReference: tx.paymentReference,
    })
    return { ok: false, flagged: true }
  }

  const session = await mongoose.startSession()
  let outcome = { ok: true, alreadyRefunded: false }

  try {
    await session.withTransaction(async () => {
      const refundedTx = await transactionModel.findOneAndUpdate(
        { _id: tx._id, status: 'paid' },
        { $set: { status: 'refunded' } },
        { session, returnDocument: 'after' }
      )

      if (!refundedTx) {
        outcome = { ok: true, alreadyRefunded: true }
        return
      }

      const currentUser = await userModel
        .findById(tx.userId)
        .select('credits')
        .session(session)
        .lean()
      const nextCredits = Math.max(0, (currentUser?.credits ?? 0) - tx.credits)

      await userModel.findByIdAndUpdate(
        tx.userId,
        { $set: { credits: nextCredits } },
        { session }
      )
    })
  } finally {
    await session.endSession()
  }

  return outcome
}

export const createCheckoutSession = async (req, res) => {
  const { planId } = req.body || {}
  const plan = typeof planId === 'string' ? PAYMENT_PLANS[planId] : null

  if (!plan) {
    return res.status(400).json({
      success: false,
      message: 'Invalid credit package selected.',
    })
  }

  const sfConfig = getSafepayClient()
  if (!sfConfig) {
    return res.status(503).json({
      success: false,
      message: 'Payment gateway is not configured yet.',
    })
  }

  const pendingTx = await transactionModel.create({
    userId: req.user._id,
    plan: plan.id,
    amount: plan.price,
    credits: plan.credits,
    status: 'pending',
  })

  try {
    const sessionRes = await sfConfig.client.payments.session.setup({
      merchant_api_key: sfConfig.apiKey,
      intent: 'CYBERSOURCE',
      mode: 'payment',
      currency: plan.currency,
      amount: plan.amountInCents,
      metadata: {
        source: 'hosted',
        order_id: pendingTx._id.toString(),
      },
    })

    const trackerToken =
      sessionRes?.data?.tracker?.token || sessionRes?.tracker?.token

    if (!trackerToken || typeof trackerToken !== 'string') {
      await transactionModel.findByIdAndUpdate(pendingTx._id, {
        $set: { status: 'failed' },
      })
      return res.status(502).json({
        success: false,
        message: 'Unable to initialize Safepay payment session.',
      })
    }

    const passportRes = await sfConfig.client.client.passport.create()
    const tbt =
      typeof passportRes?.data === 'string'
        ? passportRes.data
        : passportRes?.data?.token || passportRes?.token

    if (!tbt || typeof tbt !== 'string') {
      await transactionModel.findByIdAndUpdate(pendingTx._id, {
        $set: { status: 'failed' },
      })
      return res.status(502).json({
        success: false,
        message: 'Unable to generate Safepay checkout token.',
      })
    }

    pendingTx.paymentReference = trackerToken
    await pendingTx.save()

    const rawClientUrl = process.env.CLIENT_URL?.trim().replace(/\/+$/, '')
    if (process.env.NODE_ENV === 'production' && !rawClientUrl) {
      await transactionModel.findByIdAndUpdate(pendingTx._id, {
        $set: { status: 'failed' },
      })
      return res.status(503).json({
        success: false,
        message: 'Payment redirect URL is not configured.',
      })
    }
    const clientUrl = rawClientUrl || 'http://localhost:5173'

    const checkoutUrl = sfConfig.client.checkout.createCheckoutUrl({
      env: 'sandbox',
      tbt,
      tracker: trackerToken,
      source: 'hosted',
      order_id: pendingTx._id.toString(),
      redirect_url: `${clientUrl}/buy`,
      cancel_url: `${clientUrl}/buy`,
    })

    return res.status(200).json({
      success: true,
      checkoutUrl,
      tracker: trackerToken,
    })
  } catch (error) {
    console.error('[Safepay Session Error]', error?.message || 'Unknown error')
    await transactionModel.findByIdAndUpdate(pendingTx._id, {
      $set: { status: 'failed' },
    })
    return res.status(502).json({
      success: false,
      message: 'Failed to create Safepay checkout session.',
    })
  }
}

export const verifyPayment = async (req, res) => {
  const { tracker } = req.body || {}

  if (!tracker || typeof tracker !== 'string' || !tracker.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Payment tracker is required.',
    })
  }

  const trimmedTracker = tracker.trim()
  const tx = await transactionModel.findOne({
    paymentReference: trimmedTracker,
    userId: req.user._id,
  })

  if (!tx) {
    return res.status(404).json({
      success: false,
      message: 'Transaction not found for this account.',
    })
  }

  if (tx.status === 'paid') {
    const user = await userModel.findById(req.user._id).select('credits').lean()
    return res.status(200).json({
      success: true,
      alreadyPaid: true,
      message: 'Payment already verified.',
      credits: user?.credits ?? 0,
    })
  }

  const sfConfig = getSafepayClient()
  if (!sfConfig) {
    return res.status(503).json({
      success: false,
      message: 'Payment gateway is not configured yet.',
    })
  }

  try {
    const reporterRes = await sfConfig.client.reporter.payments.fetch(trimmedTracker)
    const details = extractPaymentDetails(reporterRes)

    if (PAID_STATES.has(details.state)) {
      const result = await awardCreditsForPaidTransaction(tx, details)
      if (!result.ok) {
        return res.status(result.status).json({
          success: false,
          message: result.message,
        })
      }

      return res.status(200).json({
        success: true,
        alreadyPaid: result.alreadyPaid,
        message: result.alreadyPaid
          ? 'Payment already verified.'
          : `${tx.credits} credits added to your account.`,
        credits: result.credits,
      })
    }

    if (FAILED_STATES.has(details.state)) {
      await transactionModel.findOneAndUpdate(
        { _id: tx._id, status: 'pending' },
        { $set: { status: 'failed' } }
      )
      return res.status(400).json({
        success: false,
        status: 'failed',
        message: 'Payment was cancelled, failed, or expired.',
      })
    }

    return res.status(202).json({
      success: false,
      status: 'pending',
      message: 'Payment is still pending confirmation.',
    })
  } catch (error) {
    console.error('[Safepay Verify Error]', error?.message || 'Unknown error')
    return res.status(502).json({
      success: false,
      message: 'Unable to verify payment with Safepay.',
    })
  }
}

export const verifyWebhookSignature = (rawBody, signature, webhookSecret) => {
  if (!rawBody || !signature || !webhookSecret) return false

  const bodyBuffer = Buffer.isBuffer(rawBody)
    ? rawBody
    : Buffer.from(String(rawBody), 'utf8')

  const computed = crypto
    .createHmac('sha512', webhookSecret)
    .update(bodyBuffer)
    .digest('hex')

  const sigBuffer = Buffer.from(String(signature).trim().toLowerCase(), 'utf8')
  const computedBuffer = Buffer.from(computed.toLowerCase(), 'utf8')

  if (sigBuffer.length !== computedBuffer.length) {
    return false
  }

  return crypto.timingSafeEqual(sigBuffer, computedBuffer)
}

export const handleSafepayWebhook = async (req, res) => {
  const webhookSecret = process.env.SAFEPAY_WEBHOOK_SECRET?.trim()
  if (!webhookSecret) {
    return res.status(503).json({
      success: false,
      message: 'Webhook verification is not configured.',
    })
  }

  const signature = req.headers['x-sfpy-signature']
  const rawBody = Buffer.isBuffer(req.body)
    ? req.body
    : Buffer.from(JSON.stringify(req.body || {}), 'utf8')

  if (!verifyWebhookSignature(rawBody, signature, webhookSecret)) {
    return res.status(401).json({
      success: false,
      message: 'Invalid webhook signature.',
    })
  }

  let event
  try {
    event = JSON.parse(rawBody.toString('utf8'))
  } catch {
    return res.status(400).json({
      success: false,
      message: 'Malformed webhook payload.',
    })
  }

  const eventType = event?.type || ''
  const data = event?.data || {}
  const tracker = data?.tracker || data?.token || event?.tracker

  if (!tracker || typeof tracker !== 'string') {
    return res.status(200).json({ received: true })
  }

  const tx = await transactionModel.findOne({ paymentReference: tracker })
  if (!tx) {
    return res.status(200).json({ received: true })
  }

  if (eventType === 'payment.succeeded') {
    const sfConfig = getSafepayClient()
    let details = extractPaymentDetails({ data })

    if (sfConfig) {
      try {
        const reporterRes = await sfConfig.client.reporter.payments.fetch(tracker)
        const reporterDetails = extractPaymentDetails(reporterRes)
        if (!PAID_STATES.has(reporterDetails.state)) {
          return res.status(200).json({ received: true })
        }
        details = reporterDetails
      } catch (error) {
        console.error('[Safepay Webhook Reporter Error]', error?.message || 'Unknown error')
        return res.status(502).json({
          success: false,
          message: 'Unable to confirm webhook payment via Reporter API.',
        })
      }
    }

    await awardCreditsForPaidTransaction(tx, details)
    return res.status(200).json({ received: true })
  }

  if (eventType === 'payment.failed') {
    await transactionModel.findOneAndUpdate(
      { _id: tx._id, status: 'pending' },
      { $set: { status: 'failed' } }
    )
    return res.status(200).json({ received: true })
  }

  if (eventType === 'payment.refunded') {
    const refundResult = await processFullRefundTransaction(tx, data)
    if (refundResult.flagged) {
      return res.status(200).json({
        received: true,
        flagged: true,
        message: 'Partial or mismatched refund flagged for manual review.',
      })
    }
    return res.status(200).json({ received: true })
  }

  return res.status(200).json({ received: true })
}
