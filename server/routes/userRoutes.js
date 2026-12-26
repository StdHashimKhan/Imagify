import express from 'express'
import rateLimit from 'express-rate-limit'
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../controllers/userController.js'
import { protect } from '../middleware/authMiddleware.js'

const userRouter = express.Router()

const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again later.',
  },
})

userRouter.post('/register', authRateLimiter, registerUser)
userRouter.post('/login', authRateLimiter, loginUser)
userRouter.get('/me', protect, getCurrentUser)
userRouter.post('/logout', logoutUser)

export default userRouter
