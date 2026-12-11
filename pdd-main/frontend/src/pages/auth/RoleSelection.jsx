import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Car, Users } from 'lucide-react'
import { useUser } from '@/hooks/useAuth'
import { Button, GlassCard } from '@/components/Common'
import { apiCall } from '@/services/api'
import toast from 'react-hot-toast'

/**
 * Role Selection Page
 * Choose between passenger and driver roles
 */
const RoleSelection = () => {
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)

  const handleRoleSelect = async (role) => {
    setIsLoading(true)
    try {
      await apiCall('/auth/set-role', 'POST', { role })
      toast.success(`Welcome to GoRide as a ${role}!`)

      if (role === 'driver') {
        navigate('/driver/dashboard')
      } else {
        navigate('/dashboard')
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to set role')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-primary-light dark:bg-gradient-primary flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <h1 className="text-4xl font-bold text-center mb-4">Choose Your Role</h1>
        <p className="text-center text-gray-600 dark:text-gray-400 mb-12">
          Select how you'd like to use GoRide
        </p>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Passenger Card */}
          <GlassCard
            className="cursor-pointer hover:shadow-2xl transition-all transform hover:-translate-y-2"
            onClick={() => handleRoleSelect('passenger')}
          >
            <div className="text-center">
              <div className="inline-block p-4 bg-primary-100 dark:bg-primary-900/50 rounded-2xl mb-4">
                <Users size={48} className="text-primary-600 dark:text-primary-300" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Passenger</h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Book rides, find carpool partners, and enjoy convenient travel
              </p>
              <Button variant="primary" size="lg" disabled={isLoading}>
                {isLoading ? 'Setting up...' : 'Continue as Passenger'}
              </Button>
            </div>
          </GlassCard>

          {/* Driver Card */}
          <GlassCard
            className="cursor-pointer hover:shadow-2xl transition-all transform hover:-translate-y-2"
            onClick={() => handleRoleSelect('driver')}
          >
            <div className="text-center">
              <div className="inline-block p-4 bg-secondary/20 dark:bg-secondary/10 rounded-2xl mb-4">
                <Car size={48} className="text-secondary" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Driver</h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Earn money by offering rides and help others reach their destinations
              </p>
              <Button variant="secondary" size="lg" disabled={isLoading}>
                {isLoading ? 'Setting up...' : 'Continue as Driver'}
              </Button>
            </div>
          </GlassCard>
        </div>

        <p className="text-center text-gray-600 dark:text-gray-400 mt-12">
          You can change your role later in settings
        </p>
      </div>
    </div>
  )
}

export default RoleSelection
