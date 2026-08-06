import React, { useState, useEffect } from 'react'
import { MapPin, Search, Star, Clock, Users, ArrowRight } from 'lucide-react'
import { Layout, Button, GlassCard, Input, Badge, Avatar, Skeleton } from '@/components/Common'
import { useRide, useGeolocation } from '@/hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

/**
 * Passenger Dashboard
 * Main home screen for booking rides
 */
const Dashboard = () => {
  const navigate = useNavigate()
  const { fetchNearbyRides, availableRides, loading } = useRide()
  const { position, getLocation } = useGeolocation()
  const [searchData, setSearchData] = useState({
    pickup: '',
    dropoff: '',
  })

  useEffect(() => {
    getLocation()
  }, [])

  useEffect(() => {
    if (position) {
      loadNearbyRides()
    }
  }, [position])

  const loadNearbyRides = async () => {
    if (position) {
      try {
        await fetchNearbyRides(position.latitude, position.longitude)
      } catch (error) {
        toast.error('Failed to load nearby rides')
      }
    }
  }

  const handleBookRide = (rideId) => {
    navigate(`/ride-booking?rideId=${rideId}`)
  }

  const handleCreateRide = () => {
    if (!searchData.pickup || !searchData.dropoff) {
      toast.error('Please enter pickup and dropoff locations')
      return
    }
    navigate('/ride-booking', { state: { pickup: searchData.pickup, dropoff: searchData.dropoff } })
  }

  return (
    <Layout role="passenger">
      {/* Search Section */}
      <div className="mb-8">
        <GlassCard>
          <h2 className="text-xl font-bold mb-4">Where are you going?</h2>
          <div className="space-y-3">
            <Input
              icon={MapPin}
              placeholder="Pickup location"
              value={searchData.pickup}
              onChange={(e) => setSearchData({ ...searchData, pickup: e.target.value })}
            />
            <Input
              icon={MapPin}
              placeholder="Dropoff location"
              value={searchData.dropoff}
              onChange={(e) => setSearchData({ ...searchData, dropoff: e.target.value })}
            />
            <Button variant="primary" size="lg" onClick={handleCreateRide}>
              Book a Ride
            </Button>
          </div>
        </GlassCard>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-3 gap-3 mb-8 lg:grid-cols-6">
        {['Comfort', 'Carpool', 'Schedule', 'Bike', 'Auto', 'Premium'].map((type) => (
          <button
            key={type}
            onClick={() => navigate('/ride-booking')}
            className="p-4 glass rounded-glass text-center hover:shadow-lg transition-all transform hover:-translate-y-1"
          >
            <div className="text-2xl mb-2">
              {type === 'Comfort' && '🚗'}
              {type === 'Carpool' && '👥'}
              {type === 'Schedule' && '📅'}
              {type === 'Bike' && '🏍️'}
              {type === 'Auto' && '🛺'}
              {type === 'Premium' && '✨'}
            </div>
            <p className="text-xs font-semibold">{type}</p>
          </button>
        ))}
      </div>

      {/* Location Status */}
      {!position && (
        <GlassCard className="mb-8 border-l-4 border-warning bg-yellow-50 dark:bg-yellow-900/20">
          <p className="text-sm mb-3">Location not detected. Enable location for better experience.</p>
          <Button variant="outline" size="sm" onClick={getLocation}>
            Enable Location
          </Button>
        </GlassCard>
      )}

      {/* Nearby Rides */}
      <div>
        <h3 className="text-lg font-bold mb-4">Available Rides Near You</h3>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} height="h-24" className="rounded-glass" />
            ))}
          </div>
        ) : availableRides.length > 0 ? (
          <div className="space-y-3">
            {availableRides.map((ride) => (
              <GlassCard
                key={ride.id}
                className="cursor-pointer hover:shadow-lg transition-all p-4"
              >
                <div className="flex items-center gap-4">
                  <Avatar src={ride.driverPhoto} name={ride.driverName} size="md" />
                  <div className="flex-1">
                    <h4 className="font-semibold">{ride.driverName}</h4>
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mt-1">
                      <Star size={14} className="fill-yellow-400 text-yellow-400" />
                      <span>{ride.rating} ({ride.reviews} reviews)</span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                      {ride.vehicle} • {ride.distance}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold">₹{ride.fare}</p>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleBookRide(ride.id)}
                    >
                      Book
                    </Button>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        ) : (
          <GlassCard className="text-center py-8">
            <p className="text-gray-500 dark:text-gray-400 mb-4">No rides available right now</p>
            <Button variant="outline" onClick={loadNearbyRides}>
              Refresh
            </Button>
          </GlassCard>
        )}
      </div>
    </Layout>
  )
}

export default Dashboard
