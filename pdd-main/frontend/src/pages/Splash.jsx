import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

/**
 * Splash Screen
 * Initial loading screen with app branding
 */
const Splash = () => {
  const navigate = useNavigate()
  const { isAuthenticated, loading } = useAuth()

  useEffect(() => {
    const timer = setTimeout(() => {
      if (isAuthenticated) {
        navigate('/dashboard')
      } else {
        navigate('/onboarding')
      }
    }, 2000)

    return () => clearTimeout(timer)
  }, [isAuthenticated, loading, navigate])

  return (
    <div className="h-screen bg-gradient-primary flex flex-col items-center justify-center">
      <div className="animate-fade-in">
        <div className="w-24 h-24 bg-white rounded-2xl flex items-center justify-center mb-6 shadow-2xl">
          <span className="text-4xl font-bold text-primary-600">GR</span>
        </div>
        <h1 className="text-4xl font-bold text-white text-center mb-2">GoRide</h1>
        <p className="text-white/80 text-center text-sm">
          Smart Ride Sharing & Route Optimization
        </p>
      </div>

      {/* Loading indicator */}
      <div className="absolute bottom-20 flex gap-2">
        <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
        <div className="w-2 h-2 bg-white rounded-full animate-pulse delay-100"></div>
        <div className="w-2 h-2 bg-white rounded-full animate-pulse delay-200"></div>
      </div>
    </div>
  )
}

export default Splash
