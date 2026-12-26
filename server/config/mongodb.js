import mongoose from 'mongoose'

const READY_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
}

let listenersRegistered = false

export const getDBStatus = () => {
  return READY_STATES[mongoose.connection.readyState] || 'unknown'
}

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI?.trim()

  if (!uri || uri === 'your_mongodb_atlas_connection_string') {
    console.warn('MONGODB_URI is not configured. Database connection skipped.')
    return false
  }

  if (!listenersRegistered) {
    mongoose.connection.on('connected', () => {
      console.log('MongoDB connected')
    })

    mongoose.connection.on('error', () => {
      console.error('MongoDB connection error occurred')
    })

    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected')
    })

    listenersRegistered = true
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    })
    return true
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error.message)
    return false
  }
}
