import { useContext } from 'react'
import { AuthContext } from '@/context/AuthContext'
import { UserContext } from '@/context/UserContext'
import { RideContext } from '@/context/RideContext'

/**
 * Custom hook to use AuthContext
 * Provides access to authentication state and functions
 */
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

/**
 * Custom hook to use UserContext
 * Provides access to user profile, wallet, and preferences
 */
export const useUser = () => {
  const context = useContext(UserContext)
  if (!context) {
    throw new Error('useUser must be used within UserProvider')
  }
  return context
}

/**
 * Custom hook to use RideContext
 * Provides access to ride booking and tracking
 */
export const useRide = () => {
  const context = useContext(RideContext)
  if (!context) {
    throw new Error('useRide must be used within RideProvider')
  }
  return context
}

/**
 * Custom hook for geolocation
 * Returns current position and methods to get location
 */
export const useGeolocation = () => {
  const [position, setPosition] = React.useState(null)
  const [error, setError] = React.useState(null)
  const [loading, setLoading] = React.useState(false)

  const getLocation = React.useCallback(() => {
    setLoading(true)
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setPosition({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          })
          setLoading(false)
        },
        (err) => {
          setError(err.message)
          setLoading(false)
        }
      )
    } else {
      setError('Geolocation is not supported')
      setLoading(false)
    }
  }, [])

  return { position, error, loading, getLocation }
}

import React from 'react'
