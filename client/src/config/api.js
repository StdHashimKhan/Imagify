import axios from 'axios'

const envBackendUrl = import.meta.env.VITE_BACKEND_URL?.trim().replace(/\/+$/, '')

// In production, use relative /api/* paths so requests flow through Vercel's same-origin proxy.
export const BACKEND_URL = import.meta.env.PROD
  ? ''
  : envBackendUrl || 'http://localhost:4000'

export const api = axios.create({
  baseURL: BACKEND_URL,
  withCredentials: true,
})
