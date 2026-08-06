import React, { createContext, useState, useCallback } from 'react'
import { apiCall } from '@/services/api'

/**
 * RideContext - Manages ride booking, tracking, and ride history
 * Handles ride creation, updates, cancellation, and real-time tracking
 */
export const RideContext = createContext()

export const RideProvider = ({ children }) => {
  const [currentRide, setCurrentRide] = useState(null)
  const [rides, setRides] = useState([])
  const [availableRides, setAvailableRides] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [rideUpdates, setRideUpdates] = useState({})

  const createRide = useCallback(async (rideData) => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiCall('/rides', 'POST', rideData)
      setCurrentRide(response.data)
      return response.data
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create ride')
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchNearbyRides = useCallback(async (latitude, longitude, radius = 5) => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiCall('/rides/nearby', 'POST', { latitude, longitude, radius })
      setAvailableRides(response.data)
      return response.data
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch nearby rides')
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchRideHistory = useCallback(async (userId) => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiCall(`/users/${userId}/rides`, 'GET')
      setRides(response.data)
      return response.data
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch ride history')
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchRide = useCallback(async (rideId) => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiCall(`/rides/${rideId}`, 'GET')
      setCurrentRide(response.data)
      return response.data
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch ride')
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const cancelRide = useCallback(async (rideId, reason) => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiCall(`/rides/${rideId}/cancel`, 'POST', { reason })
      setCurrentRide(null)
      return response.data
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel ride')
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const rateRide = useCallback(async (rideId, rating, review) => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiCall(`/rides/${rideId}/rate`, 'POST', { rating, review })
      return response.data
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to rate ride')
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const sosRide = useCallback(async (rideId, location) => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiCall(`/rides/${rideId}/sos`, 'POST', { location })
      return response.data
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send SOS')
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const updateRideStatus = useCallback((rideId, status, data) => {
    setRideUpdates((prev) => ({
      ...prev,
      [rideId]: { status, ...data }
    }))
  }, [])

  const value = {
    currentRide,
    rides,
    availableRides,
    loading,
    error,
    rideUpdates,
    createRide,
    fetchNearbyRides,
    fetchRideHistory,
    fetchRide,
    cancelRide,
    rateRide,
    sosRide,
    updateRideStatus,
  }

  return <RideContext.Provider value={value}>{children}</RideContext.Provider>
}
