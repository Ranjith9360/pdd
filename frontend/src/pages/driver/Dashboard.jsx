import React from 'react'
import { Layout, Button, GlassCard, Badge, Avatar } from '@/components/Common'
import { TrendingUp, DollarSign, Users, Star } from 'lucide-react'

/**
 * Driver Dashboard
 * Main dashboard for drivers
 */
const DriverDashboard = () => {
  const stats = {
    todayEarnings: 1250,
    thisWeek: 8500,
    rating: 4.8,
    rides: 245,
    acceptanceRate: 98,
  }

  return (
    <Layout role="driver">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Driver Dashboard</h1>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-5 gap-4 mb-8">
          <GlassCard className="text-center">
            <DollarSign size={28} className="mx-auto text-primary-500 mb-2" />
            <p className="text-sm text-gray-600 dark:text-gray-400">Today's Earnings</p>
            <p className="text-2xl font-bold">₹{stats.todayEarnings}</p>
          </GlassCard>
          <GlassCard className="text-center">
            <TrendingUp size={28} className="mx-auto text-secondary mb-2" />
            <p className="text-sm text-gray-600 dark:text-gray-400">This Week</p>
            <p className="text-2xl font-bold">₹{stats.thisWeek}</p>
          </GlassCard>
          <GlassCard className="text-center">
            <Star size={28} className="mx-auto text-yellow-500 mb-2" />
            <p className="text-sm text-gray-600 dark:text-gray-400">Rating</p>
            <p className="text-2xl font-bold">{stats.rating}</p>
          </GlassCard>
          <GlassCard className="text-center">
            <Users size={28} className="mx-auto text-blue-500 mb-2" />
            <p className="text-sm text-gray-600 dark:text-gray-400">Total Rides</p>
            <p className="text-2xl font-bold">{stats.rides}</p>
          </GlassCard>
          <GlassCard className="text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">Acceptance Rate</p>
            <p className="text-2xl font-bold">{stats.acceptanceRate}%</p>
          </GlassCard>
        </div>

        {/* Availability */}
        <GlassCard className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold">Availability</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">You are currently online</p>
            </div>
            <button className="w-16 h-8 bg-secondary rounded-full flex items-center justify-end pr-1">
              <div className="w-6 h-6 bg-white rounded-full shadow-lg" />
            </button>
          </div>
        </GlassCard>

        {/* Active Rides */}
        <div>
          <h3 className="text-xl font-bold mb-4">Ride Requests</h3>
          <div className="space-y-4">
            {[1, 2].map((ride) => (
              <GlassCard key={ride} className="hover:shadow-lg transition-all">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h4 className="font-semibold mb-2">Ride Request #{12345 + ride}</h4>
                    <p className="text-sm mb-2">📍 Sector 5, Noida → Gurgaon Tech Park</p>
                    <div className="flex gap-3">
                      <Badge variant="success">2 passengers</Badge>
                      <Badge variant="primary">₹250</Badge>
                      <Badge variant="warning">5 min away</Badge>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="danger" size="sm">Decline</Button>
                    <Button variant="primary" size="sm">Accept</Button>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default DriverDashboard
