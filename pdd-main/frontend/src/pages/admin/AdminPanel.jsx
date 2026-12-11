import React from 'react'
import { Layout, Button, GlassCard } from '@/components/Common'

/**
 * Admin Panel
 * Admin dashboard for managing users, drivers, and rides
 */
const AdminPanel = () => {
  return (
    <Layout role="admin" showNav={false}>
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

        <div className="grid md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Users', value: '15,234', icon: '👥' },
            { label: 'Active Drivers', value: '3,421', icon: '🚗' },
            { label: 'Daily Revenue', value: '₹2.5L', icon: '💰' },
            { label: 'Active Rides', value: '847', icon: '📍' },
          ].map((stat, idx) => (
            <GlassCard key={idx} className="text-center">
              <p className="text-3xl mb-2">{stat.icon}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</p>
              <p className="text-2xl font-bold">{stat.value}</p>
            </GlassCard>
          ))}
        </div>

        <GlassCard>
          <p>Admin panel features will include user management, ride monitoring, revenue analytics, and reports</p>
        </GlassCard>
      </div>
    </Layout>
  )
}

export default AdminPanel
