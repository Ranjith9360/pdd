import React from 'react'
import { MapPin, Phone, Mail, User, Lock, Eye, EyeOff } from 'lucide-react'
import { Layout as NavigationLayout } from './Navigation'

export const Layout = NavigationLayout

/**
 * Reusable Button Component
 * Supports multiple variants and sizes
 */
export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}) => {
  const baseStyles = 'font-semibold rounded-lg transition-all duration-300 font-poppins'
  
  const variants = {
    primary: 'bg-gradient-primary hover:shadow-lg text-white',
    secondary: 'bg-secondary hover:bg-green-600 text-white',
    outline: 'border-2 border-primary-500 text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20',
    danger: 'bg-danger hover:bg-red-600 text-white',
    ghost: 'text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20',
  }

  const sizes = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-2.5 text-base',
    lg: 'px-6 py-3 text-lg',
    xl: 'px-8 py-4 text-lg w-full',
  }

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

/**
 * Input Field Component
 * Reusable text input with icon support
 */
export const Input = ({
  label,
  icon: Icon,
  error,
  type = 'text',
  className = '',
  ...props
}) => {
  const [showPassword, setShowPassword] = React.useState(false)
  const isPassword = type === 'password'

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
        )}
        <input
          type={isPassword && showPassword ? 'text' : type}
          className={`w-full pl-10 pr-10 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-800 dark:text-white transition-all duration-300 ${className}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  )
}

/**
 * Glassmorphism Card Component
 * Used throughout the app for modern card design
 */
export const GlassCard = ({ children, className = '', ...props }) => {
  return (
    <div
      className={`glass p-6 rounded-glass shadow-lg ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}

/**
 * Loading Skeleton Component
 * Placeholder while content loads
 */
export const Skeleton = ({ className = '', width = 'w-full', height = 'h-4' }) => {
  return <div className={`skeleton ${width} ${height} rounded-lg`} />
}

/**
 * Avatar Component
 * Display user profile picture with fallback
 */
export const Avatar = ({ src, name, size = 'md', className = '' }) => {
  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-base',
    xl: 'w-20 h-20 text-lg',
  }

  const initials = name
    ?.split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()

  return src ? (
    <img
      src={src}
      alt={name}
      className={`rounded-full object-cover ${sizes[size]} ${className}`}
    />
  ) : (
    <div className={`rounded-full bg-gradient-primary flex items-center justify-center text-white font-bold ${sizes[size]} ${className}`}>
      {initials}
    </div>
  )
}

/**
 * Badge Component
 * For displaying status, tags, etc.
 */
export const Badge = ({ children, variant = 'primary', className = '' }) => {
  const variants = {
    primary: 'bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-100',
    secondary: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100',
    danger: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100',
    warning: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100',
    success: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100',
  }

  return (
    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${variants[variant]} ${className}`}>
      {children}
    </span>
  )
}

/**
 * Modal Component
 * For popups and dialogs
 */
export const Modal = ({ isOpen, title, children, onClose, actions }) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-glass w-full max-w-md p-6 glass shadow-xl">
        <h2 className="text-xl font-bold mb-4">{title}</h2>
        <div className="mb-6">{children}</div>
        <div className="flex gap-3 justify-end">
          {actions?.map((action, idx) => (
            <Button
              key={idx}
              variant={action.variant || 'ghost'}
              onClick={action.onClick}
              className="text-sm"
            >
              {action.label}
            </Button>
          ))}
          <Button variant="ghost" onClick={onClose} className="text-sm">
            Close
          </Button>
        </div>
      </div>
    </div>
  )
}

/**
 * Toast Notification Component
 * For quick notifications
 */
export const Toast = ({ message, type = 'info', onClose }) => {
  React.useEffect(() => {
    const timer = setTimeout(onClose, 3000)
    return () => clearTimeout(timer)
  }, [onClose])

  const types = {
    info: 'bg-blue-500',
    success: 'bg-green-500',
    error: 'bg-red-500',
    warning: 'bg-yellow-500',
  }

  return (
    <div className={`${types[type]} text-white px-4 py-3 rounded-lg shadow-lg animate-slide-in`}>
      {message}
    </div>
  )
}
