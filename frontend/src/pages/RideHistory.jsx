import React from 'react'
import { Layout, GlassCard, Badge, Avatar } from '@/components/Common'
import { Calendar, MapPin, DollarSign, Star, MessageCircle } from 'lucide-react'

/**
 * Ride History Page
 * View all past rides with details
 */
const RideHistory = () => {
  const rides = [
    {
      id: 1,
      date: '2024-01-15',
      driver: 'Rajesh Kumar',
      from: 'Sector 5, Noida',
      to: 'Gurgaon Tech Park',
      fare: 250,
      rating: 5,
      status: 'completed',
    },
    {
      id: 2,
      date: '2024-01-14',
      driver: 'Priya Sharma',
      from: 'Noida City Centre',
      to: 'Greater Noida',
      fare: 180,
      rating: 4,
      status: 'completed',
    },
    {
      id: 3,
      date: '2024-01-13',
      driver: 'Amit Singh',
      from: 'DND Expressway',
      to: 'Cyber Hub, Gurgaon',
      fare: 320,
      rating: 5,
      status: 'completed',
    },
  ]

  return (
    <Layout role="passenger">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Ride History</h1>

        <div className="space-y-4">
          {rides.map((ride) => (
            <GlassCard key={ride.id} className="hover:shadow-lg transition-all">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <Avatar name={ride.driver} size="md" />
                    <div>
                      <p className="font-semibold">{ride.driver}</p>
                      <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-gray-500" />
                        <span className="text-sm text-gray-600 dark:text-gray-400">{ride.date}</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-start gap-2">
                      <MapPin size={16} className="text-primary-500 mt-0.5" />
                      <div className="text-sm">
                        <p className="text-gray-600 dark:text-gray-400">From</p>
                        <p className="font-semibold">{ride.from}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin size={16} className="text-secondary mt-0.5" />
                      <div className="text-sm">
                        <p className="text-gray-600 dark:text-gray-400">To</p>
                        <p className="font-semibold">{ride.to}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-2xl font-bold">₹{ride.fare}</p>
                  <div className="flex items-center gap-1 justify-end mt-2 text-yellow-500">
                    {'⭐'.repeat(ride.rating)}
                  </div>
                </div>
              </div>

              <div className="flex gap-2 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <button className="flex-1 px-4 py-2 text-sm font-semibold text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors flex items-center justify-center gap-2">
                  <MessageCircle size={16} />
                  Message Driver
                </button>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </Layout>
  )
}

export default RideHistory
