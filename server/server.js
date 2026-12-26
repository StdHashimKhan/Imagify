import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import 'dotenv/config'
import { connectDB, getDBStatus } from './config/mongodb.js'
import userRouter from './routes/userRoutes.js'
import imageRouter from './routes/imageRoutes.js'
import paymentRouter from './routes/paymentRoutes.js'

const app = express()
const PORT = process.env.PORT || 4000
const CLIENT_URL =
  process.env.CLIENT_URL?.trim().replace(/\/+$/, '') || 'http://localhost:5173'

// Trust Render's reverse proxy for accurate client IP rate limiting
app.set('trust proxy', 1)

// Preserve raw body for Safepay webhook HMAC signature verification
app.use('/api/payment/webhook', express.raw({ type: 'application/json' }))

// Middleware
app.use(express.json())
app.use(cookieParser())
app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  })
)

// Connect to MongoDB (if MONGODB_URI is configured)
await connectDB()

// Health & database status routes
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Imagify API is running',
  })
})

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    message: 'Imagify server is healthy',
  })
})

app.get('/api/db-status', (req, res) => {
  const status = getDBStatus()
  const isConnected = status === 'connected'

  res.status(isConnected ? 200 : 503).json({
    success: isConnected,
    database: status,
    message: isConnected
      ? 'Database connection is active'
      : 'Database is not connected',
  })
})

// API routes
app.use('/api/user', userRouter)
app.use('/api/image', imageRouter)
app.use('/api/payment', paymentRouter)

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`)
})
