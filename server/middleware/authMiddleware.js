import jwt from 'jsonwebtoken'
import userModel from '../models/userModel.js'

export const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.token

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in.',
      })
    }

    const secret = process.env.JWT_SECRET
    if (!secret) {
      return res.status(500).json({
        success: false,
        message: 'Authentication service is not configured.',
      })
    }

    const decoded = jwt.verify(token, secret)
    const user = await userModel.findById(decoded.id).select('-password')

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Session is no longer valid. Please log in again.',
      })
    }

    req.user = user
    next()
  } catch (error) {
    if (error.name === 'TokenExpiredError' || error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired session. Please log in again.',
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Unable to verify authentication session.',
    })
  }
}
