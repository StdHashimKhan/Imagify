import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import userModel from '../models/userModel.js'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD_LENGTH = 6
const MAX_PASSWORD_LENGTH = 128
const MAX_BCRYPT_BYTES = 72
const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000

const getCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === 'production'
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    maxAge: COOKIE_MAX_AGE_MS,
  }
}

const signToken = (userId) => {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw new Error('JWT_SECRET is not configured')
  }
  return jwt.sign({ id: userId }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  })
}

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  credits: user.credits,
})

export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body || {}

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Full name must be at least 2 characters.',
      })
    }

    if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      })
    }

    if (!password || typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
      return res.status(400).json({
        success: false,
        message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
      })
    }

    if (
      password.length > MAX_PASSWORD_LENGTH ||
      Buffer.byteLength(password, 'utf8') > MAX_BCRYPT_BYTES
    ) {
      return res.status(400).json({
        success: false,
        message: `Password cannot exceed ${MAX_BCRYPT_BYTES} bytes.`,
      })
    }

    const normalizedEmail = email.trim().toLowerCase()
    const existingUser = await userModel.findOne({ email: normalizedEmail })

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      })
    }

    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)

    const user = await userModel.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    })

    const token = signToken(user._id)
    res.cookie('token', token, getCookieOptions())

    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      user: sanitizeUser(user),
    })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Unable to register account. Please try again.',
    })
  }
}

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body || {}

    if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      })
    }

    if (
      !password ||
      typeof password !== 'string' ||
      password.length > MAX_PASSWORD_LENGTH ||
      Buffer.byteLength(password, 'utf8') > MAX_BCRYPT_BYTES
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    const normalizedEmail = email.trim().toLowerCase()
    const user = await userModel.findOne({ email: normalizedEmail }).select('+password')

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    const token = signToken(user._id)
    res.cookie('token', token, getCookieOptions())

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      user: sanitizeUser(user),
    })
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Unable to log in. Please try again.',
    })
  }
}

export const getCurrentUser = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: sanitizeUser(req.user),
  })
}

export const logoutUser = async (req, res) => {
  const { maxAge: _maxAge, ...clearOptions } = getCookieOptions()
  res.clearCookie('token', clearOptions)

  return res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  })
}
