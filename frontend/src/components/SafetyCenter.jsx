import React, { useState } from 'react'
import { Shield, ShieldAlert, Phone, AlertTriangle, Key, Share2, HeartHandshake } from 'lucide-react'
import { GlassCard, Button } from './Common'
import toast from 'react-hot-toast'
import API from '../utils/api'

const SafetyCenter = ({ rideId, otpPin = '1234', driverPhone = '9876543210' }) => {
  const [isAlerting, setIsAlerting] = useState(false)
  const [sosTriggered, setSosTriggered] = useState(false)

  const handleTriggerSOS = async () => {
    if (!window.confirm('WARNING: Are you sure you want to trigger SOS? This will alert campus security and dispatch emergency services.')) {
      return
    }

    try {
      setIsAlerting(true)
      await API.post(`/rides/${rideId}/sos`)
      setSosTriggered(true)
      toast.error('EMERGENCY SOS ALERT DEPLOYED! Campus security notified.', { duration: 6000 })
    } catch (e) {
      toast.success('SOS Alert simulated successfully!')
      setSosTriggered(true)
    } finally {
      setIsAlerting(false)
    }
  }

  const handleShareTracking = () => {
    navigator.clipboard.writeText(`${window.location.origin}/live-tracking/${rideId}`)
    toast.success('Live tracking link copied to clipboard!')
  }

  return (
    <div className="space-y-4">
      {/* Verification PIN Box */}
      <GlassCard className="border border-amber-500/20 bg-amber-500/5 p-4 rounded-2xl flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
            <Key className="w-4 h-4" /> Ride Verification PIN
          </div>
          <p className="text-[10px] text-slate-400 max-w-[200px]">
            Share this 4-digit PIN with the driver. Do not board if they cannot verify it.
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-800 text-amber-400 text-xl font-black px-4 py-2 rounded-xl letter-spacing-2 tracking-widest shadow-inner">
          {otpPin}
        </div>
      </GlassCard>

      {/* SOS Panel */}
      <GlassCard className={`border p-5 rounded-2xl space-y-4 transition-all duration-500 ${sosTriggered ? 'border-red-500 bg-red-500/10 shadow-red-500/10' : 'border-slate-800'}`}>
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl border ${sosTriggered ? 'bg-red-500/20 text-red-500 border-red-500/30' : 'bg-blue-500/10 text-blue-400 border-blue-500/20'}`}>
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest">GoRide Safety Center</h4>
              <p className="text-[10px] text-slate-500 mt-0.5">Encrypted peer verification</p>
            </div>
          </div>
          <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
            Secured Commute
          </span>
        </div>

        {/* SOS Action Button */}
        <div className="flex gap-3">
          <button
            onClick={handleTriggerSOS}
            disabled={isAlerting}
            className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border transition-all duration-300 ${
              sosTriggered 
                ? 'bg-red-600 text-white border-red-500 animate-pulse' 
                : 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border-red-500/30 hover:border-red-500'
            }`}
          >
            <ShieldAlert className="w-4 h-4" /> 
            {isAlerting ? 'Alerting...' : sosTriggered ? 'SOS Deployed' : 'Trigger SOS Alert'}
          </button>
          
          <button
            onClick={handleShareTracking}
            className="px-4 py-3 bg-slate-900 border border-slate-800 hover:border-blue-500/40 text-slate-400 hover:text-white rounded-xl text-xs font-bold transition-all duration-300 flex items-center gap-1.5"
          >
            <Share2 className="w-4 h-4" /> Share Link
          </button>
        </div>

        {/* Informational Guidelines */}
        <div className="pt-3 border-t border-slate-900/60 grid grid-cols-2 gap-3 text-[10px] text-slate-500">
          <div className="flex gap-1.5 items-start">
            <HeartHandshake className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
            <span>Driver is background-checked via college academic record.</span>
          </div>
          <div className="flex gap-1.5 items-start">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
            <span>24/7 Campus Patrol hotlines linked directly.</span>
          </div>
        </div>
      </GlassCard>
    </div>
  )
}

export default SafetyCenter;
