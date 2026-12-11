import React, { createContext, useState, useCallback } from 'react'
import { apiCall } from '@/services/api'

/**
 * UserContext - Manages user profile, preferences, and wallet
 * Handles user data updates, wallet balance, preferences
 */
export const UserContext = createContext()

export const UserProvider = ({ children }) => {
  const [profile, setProfile] = useState(null)
  const [wallet, setWallet] = useState({ balance: 0, transactions: [] })
  const [preferences, setPreferences] = useState({
    darkMode: localStorage.getItem('darkMode') === 'true',
    notifications: true,
    shareLocation: true,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Fetch user profile
  const fetchProfile = useCallback(async (userId) => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiCall(`/users/${userId}`, 'GET')
      setProfile(response.data)
      return response.data
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch profile')
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  // Update user profile
  const updateProfile = useCallback(async (userId, updates) => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiCall(`/users/${userId}`, 'PUT', updates)
      setProfile(response.data)
      return response.data
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile')
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  // Fetch wallet
  const fetchWallet = useCallback(async (userId) => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiCall(`/wallet/${userId}`, 'GET')
      setWallet(response.data)
      return response.data
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch wallet')
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  // Add to wallet
  const addToWallet = useCallback(async (userId, amount) => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiCall(`/wallet/${userId}/add`, 'POST', { amount })
      setWallet(response.data)
      return response.data
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add to wallet')
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  // Update preferences
  const updatePreferences = useCallback((newPreferences) => {
    const updated = { ...preferences, ...newPreferences }
    setPreferences(updated)
    
    if ('darkMode' in newPreferences) {
      localStorage.setItem('darkMode', newPreferences.darkMode)
    }
    
    return updated
  }, [preferences])

  const value = {
    profile,
    wallet,
    preferences,
    loading,
    error,
    fetchProfile,
    updateProfile,
    fetchWallet,
    addToWallet,
    updatePreferences,
  }

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>
}
