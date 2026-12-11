import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mail, Lock, Phone } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { Button, Input, GlassCard } from '@/components/Common'
import toast from 'react-hot-toast'

/**
 * Login Page
 * Email/password and OTP-based login
 */
const Login = () => {
  const navigate = useNavigate()
  const { login, verifyOTP } = useAuth()
  const [mode, setMode] = useState('email') // 'email' or 'phone'
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    phone: '',
    otp: '',
  })
  const [errors, setErrors] = useState({})
  const [step, setStep] = useState(1) // 1: email/phone, 2: verification

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setErrors(prev => ({ ...prev, [name]: '' }))
  }

  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  }

  const handleEmailLogin = async (e) => {
    e.preventDefault()
    const newErrors = {}

    if (!formData.email) newErrors.email = 'Email is required'
    else if (!validateEmail(formData.email)) newErrors.email = 'Invalid email'

    if (!formData.password) newErrors.password = 'Password is required'

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setIsLoading(true)
    try {
      await login(formData.email, formData.password)
      toast.success('Logged in successfully!')
      navigate('/dashboard')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed')
    } finally {
      setIsLoading(false)
    }
  }

  const handlePhoneLogin = async (e) => {
    e.preventDefault()
    const newErrors = {}

    if (!formData.phone) newErrors.phone = 'Phone number is required'
    if (!formData.otp) newErrors.otp = 'OTP is required'

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setIsLoading(true)
    try {
      await verifyOTP(formData.phone, formData.otp)
      toast.success('Logged in successfully!')
      navigate('/dashboard')
    } catch (error) {
      toast.error(error.response?.data?.message || 'OTP verification failed')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-primary-light dark:bg-gradient-primary flex items-center justify-center p-4">
      <GlassCard className="w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-2">GoRide</h1>
        <p className="text-center text-gray-600 dark:text-gray-400 mb-6">Welcome Back</p>

        {mode === 'email' ? (
          <form onSubmit={handleEmailLogin} className="space-y-4">
            <Input
              label="Email Address"
              icon={Mail}
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
              placeholder="your@email.com"
            />
            <Input
              label="Password"
              icon={Lock}
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
              placeholder="••••••••"
            />
            <Button
              type="submit"
              variant="primary"
              size="xl"
              disabled={isLoading}
            >
              {isLoading ? 'Logging in...' : 'Login'}
            </Button>
          </form>
        ) : (
          <form onSubmit={handlePhoneLogin} className="space-y-4">
            <Input
              label="Phone Number"
              icon={Phone}
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              error={errors.phone}
              placeholder="+91 9876543210"
            />
            <Input
              label="OTP"
              type="text"
              name="otp"
              value={formData.otp}
              onChange={handleChange}
              error={errors.otp}
              placeholder="Enter 6-digit OTP"
              maxLength={6}
            />
            <Button
              type="submit"
              variant="primary"
              size="xl"
              disabled={isLoading}
            >
              {isLoading ? 'Verifying...' : 'Verify OTP'}
            </Button>
          </form>
        )}

        <div className="mt-6 flex gap-2">
          <Button
            variant={mode === 'email' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setMode('email')}
            className="flex-1"
          >
            Email
          </Button>
          <Button
            variant={mode === 'phone' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setMode('phone')}
            className="flex-1"
          >
            Phone
          </Button>
        </div>

        <p className="text-center mt-6 text-gray-600 dark:text-gray-400">
          Don't have an account?{' '}
          <button
            onClick={() => navigate('/signup')}
            className="text-primary-500 font-semibold hover:text-primary-600"
          >
            Sign up
          </button>
        </p>
      </GlassCard>
    </div>
  )
}

export default Login
