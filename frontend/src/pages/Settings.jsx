import React from 'react'
import { Layout, Button, GlassCard, Input, Badge } from '@/components/Common'
import { Bell, Moon, Shield, Globe, LogOut, Trash2 } from 'lucide-react'
import { useUser } from '@/hooks/useAuth'

/**
 * Settings Page
 * User preferences and account settings
 */
const Settings = () => {
  const { preferences, updatePreferences } = useUser()
  const [settings, setSettings] = React.useState(preferences)

  const handleToggle = (key) => {
    const updated = { ...settings, [key]: !settings[key] }
    setSettings(updated)
    updatePreferences(updated)
  }

  return (
    <Layout role="passenger">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Settings</h1>

        {/* Notifications */}
        <GlassCard className="mb-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Bell size={20} />
            Notifications
          </h3>
          <div className="space-y-4">
            {[
              { label: 'Push Notifications', key: 'notifications' },
              { label: 'Email Notifications', key: 'emailNotifications' },
              { label: 'SMS Alerts', key: 'smsAlerts' },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between">
                <span>{item.label}</span>
                <button
                  onClick={() => handleToggle(item.key)}
                  className={`w-12 h-6 rounded-full transition-colors ${
                    settings[item.key] ? 'bg-primary-500' : 'bg-gray-300'
                  }`}
                >
                  <div
                    className={`w-5 h-5 bg-white rounded-full transition-transform ${
                      settings[item.key] ? 'translate-x-6' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Preferences */}
        <GlassCard className="mb-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Moon size={20} />
            Preferences
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span>Dark Mode</span>
              <button
                onClick={() => handleToggle('darkMode')}
                className={`w-12 h-6 rounded-full transition-colors ${
                  settings.darkMode ? 'bg-primary-500' : 'bg-gray-300'
                }`}
              >
                <div
                  className={`w-5 h-5 bg-white rounded-full transition-transform ${
                    settings.darkMode ? 'translate-x-6' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <span>Share Location</span>
              <button
                onClick={() => handleToggle('shareLocation')}
                className={`w-12 h-6 rounded-full transition-colors ${
                  settings.shareLocation ? 'bg-primary-500' : 'bg-gray-300'
                }`}
              >
                <div
                  className={`w-5 h-5 bg-white rounded-full transition-transform ${
                    settings.shareLocation ? 'translate-x-6' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          </div>
        </GlassCard>

        {/* Privacy & Security */}
        <GlassCard className="mb-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Shield size={20} />
            Privacy & Security
          </h3>
          <div className="space-y-3">
            <Button variant="outline" className="w-full justify-start">
              Change Password
            </Button>
            <Button variant="outline" className="w-full justify-start">
              Two-Factor Authentication
            </Button>
            <Button variant="outline" className="w-full justify-start">
              Privacy Policy
            </Button>
          </div>
        </GlassCard>

        {/* Danger Zone */}
        <GlassCard className="mb-6 border-l-4 border-danger bg-red-50 dark:bg-red-900/20">
          <h3 className="font-semibold mb-4 text-danger">Danger Zone</h3>
          <div className="space-y-3">
            <Button variant="outline" className="w-full justify-start">
              <Trash2 size={18} />
              Delete Account
            </Button>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              This action cannot be undone. All your data will be permanently deleted.
            </p>
          </div>
        </GlassCard>
      </div>
    </Layout>
  )
}

export default Settings
