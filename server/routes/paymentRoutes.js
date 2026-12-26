import express from 'express'
import rateLimit from 'express-rate-limit'
import {
  createCheckoutSession,
  handleSafepayWebhook,
  verifyPayment,
} from '../controllers/paymentController.js'
import { protect } from '../middleware/authMiddleware.js'

const paymentRouter = express.Router()

const paymentRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many payment requests. Please try again later.',
  },
})

paymentRouter.post('/create-session', paymentRateLimiter, protect, createCheckoutSession)
paymentRouter.post('/verify', paymentRateLimiter, protect, verifyPayment)
paymentRouter.post('/webhook', handleSafepayWebhook)

export default paymentRouter
