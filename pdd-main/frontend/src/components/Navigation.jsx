import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Home, MapPin, MessageCircle, User, Menu, X, Compass } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'

/**
 * Bottom Navigation Component
 * Mobile navigation bar for passenger/driver
 */
export const BottomNavigation = ({ role = 'passenger' }) => {
  const location = useLocation()

  const passengerNavItems = [
    { path: '/app-home', icon: Home, label: 'Home' },
    { path: '/ride-history', icon: MapPin, label: 'Rides' },
    { path: '/chat', icon: MessageCircle, label: 'Chat' },
    { path: '/profile', icon: User, label: 'Profile' },
  ]

  const driverNavItems = [
    { path: '/dashboard/driver', icon: Home, label: 'Home' },
    { path: '/ride-history', icon: MapPin, label: 'Earnings' },
    { path: '/chat', icon: MessageCircle, label: 'Chat' },
    { path: '/profile', icon: User, label: 'Profile' },
  ]

  const navItems = role === 'passenger' ? passengerNavItems : driverNavItems

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-slate-950/80 backdrop-blur-xl border-t border-white/5 lg:hidden z-40">
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path
          const Icon = item.icon

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center w-full h-full transition-colors ${
                isActive ? 'text-blue-500' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Icon size={20} className={isActive ? 'scale-110' : ''} />
              <span className="text-[10px] font-bold mt-1">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

/**
 * Top Navigation Component
 * Header with user menu
 */
export const TopNavigation = () => {
  const { user, logout } = useAuth()
  const [isOpen, setIsOpen] = React.useState(false)

  const handleLogout = () => {
    logout()
    window.location.href = '/login'
  }

  return (
    <nav className="bg-slate-950/80 backdrop-blur-xl border-b border-white/5 sticky top-0 z-40 px-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/app-home" className="flex items-center gap-3">
            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-2 rounded-xl">
              <Compass className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-lg font-black tracking-tight text-white">Go<span className="text-blue-500">Ride</span></span>
              <span className="block text-[7px] text-slate-500 font-bold uppercase tracking-widest leading-none">Smart Commute</span>
            </div>
          </Link>

          {/* Menu Toggle */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="relative w-10 h-10 flex items-center justify-center lg:hidden text-slate-400 hover:text-white"
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          {/* User Menu - Desktop */}
          <div className="hidden lg:flex items-center gap-4">
            <span className="text-sm text-slate-300 font-bold">{user?.name}</span>
            <button
              onClick={handleLogout}
              className="px-5 py-2.5 text-xs bg-red-600/10 border border-red-500/20 text-red-500 rounded-xl hover:bg-red-600 hover:text-white font-bold transition-all"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="lg:hidden pb-4 border-t border-slate-900 mt-2 pt-4 space-y-4">
            <p className="text-sm text-slate-300 font-bold px-2">{user?.name}</p>
            <button
              onClick={handleLogout}
              className="w-full px-4 py-2.5 text-xs bg-red-600/10 border border-red-500/20 text-red-500 rounded-xl hover:bg-red-600 hover:text-white font-bold transition-all text-center block"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  )
}

/**
 * Layout Component
 * Wrapper for pages with top and bottom navigation
 */
export const Layout = ({ children, role = 'passenger', showNav = true }) => {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.05),_transparent_35%),linear-gradient(180deg,_#070913_0%,_#0c0f20_100%)] text-slate-100 pb-20 lg:pb-0">
      {showNav && <TopNavigation />}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
      {showNav && <BottomNavigation role={role} />}
    </div>
  )
}
