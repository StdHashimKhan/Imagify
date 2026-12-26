import express from 'express'
import rateLimit from 'express-rate-limit'
import { generateImage } from '../controllers/imageController.js'
import { protect } from '../middleware/authMiddleware.js'

const imageRouter = express.Router()

const imageRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many image generation requests. Please try again later.',
  },
})

imageRouter.post('/generate', imageRateLimiter, protect, generateImage)

export default imageRouter
