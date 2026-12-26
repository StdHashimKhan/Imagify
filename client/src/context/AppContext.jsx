import React, { useCallback, useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { api } from '../config/api'
import { AppContext } from './appContext'

export const AppContextProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [showLogin, setShowLogin] = useState(false)

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await api.get('/api/user/me')
      if (data?.success && data.user) {
        setUser(data.user)
      } else {
        setUser(null)
      }
    } catch {
      setUser(null)
    } finally {
      setAuthLoading(false)
    }
  }, [])

  useEffect(() => {
    let ignore = false

    const loadSession = async () => {
      try {
        const { data } = await api.get('/api/user/me')
        if (!ignore) {
          setUser(data?.success && data.user ? data.user : null)
        }
      } catch {
        if (!ignore) {
          setUser(null)
        }
      } finally {
        if (!ignore) {
          setAuthLoading(false)
        }
      }
    }

    loadSession()
    return () => {
      ignore = true
    }
  }, [])

  const login = async (email, password) => {
    const { data } = await api.post('/api/user/login', { email, password })
    if (data?.success && data.user) {
      setUser(data.user)
    }
    return data
  }

  const register = async (name, email, password) => {
    const { data } = await api.post('/api/user/register', { name, email, password })
    if (data?.success && data.user) {
      setUser(data.user)
    }
    return data
  }

  const logout = async () => {
    try {
      await api.post('/api/user/logout')
    } finally {
      setUser(null)
      toast.success('Logged out successfully.', { toastId: 'logout-success' })
    }
  }

  const updateCredits = useCallback((credits) => {
    if (typeof credits !== 'number') return
    setUser((prev) => (prev ? { ...prev, credits } : prev))
  }, [])

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        showLogin,
        setShowLogin,
        login,
        register,
        logout,
        refreshUser,
        updateCredits,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}
