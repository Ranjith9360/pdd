import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Button, GlassCard } from '@/components/Common'

/**
 * Onboarding Screens
 * Introduction to GoRide features
 */
const Onboarding = () => {
  const navigate = useNavigate()
  const [current, setCurrent] = useState(0)

  const slides = [
    {
      title: 'Smart Ride Sharing',
      description: 'Connect with nearby passengers and drivers in real-time',
      icon: '🚗',
    },
    {
      title: 'AI Route Optimization',
      description: 'Get the fastest and most fuel-efficient routes powered by AI',
      icon: '🗺️',
    },
    {
      title: 'Safe & Secure',
      description: 'Emergency SOS, verified drivers, and live sharing features',
      icon: '🛡️',
    },
    {
      title: 'Smart Fare System',
      description: 'Dynamic pricing with carpool discounts and wallet integration',
      icon: '💰',
    },
  ]

  const handleNext = () => {
    if (current === slides.length - 1) {
      navigate('/login')
    } else {
      setCurrent(current + 1)
    }
  }

  const handleSkip = () => {
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gradient-primary-light dark:bg-gradient-primary flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">{slides[current].icon}</div>
          <h2 className="text-3xl font-bold mb-4">{slides[current].title}</h2>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            {slides[current].description}
          </p>
        </div>

        {/* Indicators */}
        <div className="flex justify-center gap-2 mb-8">
          {slides.map((_, idx) => (
            <div
              key={idx}
              className={`h-2 rounded-full transition-all ${
                idx === current ? 'w-8 bg-primary-500' : 'w-2 bg-gray-400'
              }`}
            />
          ))}
        </div>

        {/* Buttons */}
        <div className="space-y-4">
          <Button
            variant="primary"
            size="xl"
            onClick={handleNext}
            className="flex items-center justify-center gap-2"
          >
            {current === slides.length - 1 ? 'Get Started' : 'Next'}
            {current !== slides.length - 1 && <ChevronRight size={20} />}
          </Button>
          {current !== slides.length - 1 && (
            <Button
              variant="ghost"
              size="xl"
              onClick={handleSkip}
            >
              Skip
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

export default Onboarding
