import React, { createContext, useState, useCallback, useEffect } from 'react'
import { apiCall } from '@/services/api'

/**
 * AuthContext - Manages authentication state and JWT tokens
 * Handles user login, logout, signup, and token persistence
 */
export const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('authToken'))

  // Initialize auth from localStorage
  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('authToken')
      const savedUser = localStorage.getItem('user')
      
      if (savedToken && savedUser) {
        try {
          setToken(savedToken)
          setUser(JSON.parse(savedUser))
        } catch (err) {
          console.error('Failed to restore auth:', err)
          localStorage.removeItem('authToken')
          localStorage.removeItem('user')
        }
      }
      setLoading(false)
    }

    initAuth()
  }, [])

  // Login function
  const login = useCallback(async (email, password) => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiCall('/auth/login', 'POST', { email, password })
      const { token, user } = response.data
      
      localStorage.setItem('authToken', token)
      localStorage.setItem('user', JSON.stringify(user))
      
      setToken(token)
      setUser(user)
      return response.data
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Login failed'
      setError(errorMessage)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  // Signup function
  const signup = useCallback(async (userData) => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiCall('/auth/signup', 'POST', userData)
      const { token, user } = response.data
      
      localStorage.setItem('authToken', token)
      localStorage.setItem('user', JSON.stringify(user))
      
      setToken(token)
      setUser(user)
      return response.data
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Signup failed'
      setError(errorMessage)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  // Logout function
  const logout = useCallback(() => {
    localStorage.removeItem('authToken')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
    setError(null)
  }, [])

  // OTP verification
  const verifyOTP = useCallback(async (phone, otp) => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiCall('/auth/verify-otp', 'POST', { phone, otp })
      const { token, user } = response.data
      
      localStorage.setItem('authToken', token)
      localStorage.setItem('user', JSON.stringify(user))
      
      setToken(token)
      setUser(user)
      return response.data
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'OTP verification failed'
      setError(errorMessage)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const value = {
    user,
    loading,
    error,
    token,
    login,
    signup,
    logout,
    verifyOTP,
    isAuthenticated: !!user && !!token,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
