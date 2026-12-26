import axios from 'axios'

const envBackendUrl = import.meta.env.VITE_BACKEND_URL?.trim().replace(/\/+$/, '')

if (import.meta.env.PROD && !envBackendUrl) {
  console.error('VITE_BACKEND_URL is not configured for production.')
}

export const BACKEND_URL =
  envBackendUrl || (import.meta.env.DEV ? 'http://localhost:4000' : '')

export const api = axios.create({
  baseURL: BACKEND_URL,
  withCredentials: true,
})
