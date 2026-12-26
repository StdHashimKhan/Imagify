import express from 'express'
import cors from 'cors'
import 'dotenv/config'

const app = express()
const PORT = process.env.PORT || 4000
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173'

// Middleware
app.use(express.json())
app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  })
)

// Health-check routes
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

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
