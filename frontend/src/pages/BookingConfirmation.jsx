import React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { CheckCircle2, ArrowRight, Home, MapPin, Wallet } from 'lucide-react'
import { Layout, Button, GlassCard } from '@/components/Common'

const BookingConfirmation = () => {
  const navigate = useNavigate()
  const { state } = useLocation()
  const ride = state?.ride

  return (
    <Layout role="passenger">
      <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.06),_transparent_30%),linear-gradient(180deg,_#070913_0%,_#0c0f20_100%)] py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <GlassCard className="text-center bg-slate-950/70 border border-white/10 shadow-2xl backdrop-blur-xl">
            <div className="mx-auto mb-6 inline-flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-xl shadow-blue-500/20">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h1 className="text-3xl font-extrabold text-white mb-3">Booking Confirmed</h1>
            <p className="text-slate-400 mb-8">
              Your ride request has been registered. An intelligent route is lock-in, and a captain will be assigned to pick you up shortly.
            </p>

            {ride ? (
              <div className="space-y-4 text-left">
                <GlassCard className="bg-slate-900/35 border-slate-800/80 p-5">
                  <div className="flex items-start gap-3 mb-4">
                    <MapPin className="w-5 h-5 text-blue-500 mt-1" />
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500 font-bold">Pickup Location</p>
                      <p className="font-semibold text-slate-200 mt-0.5">{ride.pickup?.address || 'Chennai Central Station'}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 border-t border-slate-800/60 pt-3">
                    <MapPin className="w-5 h-5 text-purple-400 mt-1" />
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500 font-bold">Dropoff Location</p>
                      <p className="font-semibold text-slate-200 mt-0.5">{ride.dropoff?.address || 'Marina Beach'}</p>
                    </div>
                  </div>
                </GlassCard>

                <div className="grid gap-4 sm:grid-cols-2">
                  <GlassCard className="bg-slate-900/35 border-slate-800/80 p-5">
                    <div className="flex items-center gap-3">
                      <Wallet className="w-5 h-5 text-emerald-400" />
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500 font-bold">Estimated Fare</p>
                        <p className="font-bold text-slate-200 mt-0.5">₹{ride.fare}</p>
                      </div>
                    </div>
                  </GlassCard>
                  <GlassCard className="bg-slate-900/35 border-slate-800/80 p-5">
                    <div className="flex items-center gap-3">
                      <Home className="w-5 h-5 text-blue-400" />
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500 font-bold">Vehicle Tier</p>
                        <p className="font-bold text-slate-200 mt-0.5 capitalize">{state?.tier || ride.type || 'Comfort'}</p>
                      </div>
                    </div>
                  </GlassCard>
                </div>
              </div>
            ) : (
              <div className="bg-slate-900/35 border border-slate-800 p-6 rounded-3xl">
                <p className="text-slate-400">Booking details are unavailable right now. Please return to your app dashboard.</p>
              </div>
            )}

            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              <Button
                variant="primary"
                size="lg"
                onClick={() => navigate(`/live-tracking/${ride?.id || ride?._id}`)}
                disabled={!ride}
                className="w-full h-12 bg-gradient-to-r from-blue-500 to-indigo-600 hover:shadow-lg shadow-blue-500/20 font-bold flex items-center justify-center gap-2"
              >
                Track Live Ride <ArrowRight className="w-5 h-5" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => navigate('/app-home')}
                className="w-full h-12 border-slate-800 text-slate-300 font-bold hover:bg-slate-900 flex items-center justify-center"
              >
                Back to App
              </Button>
            </div>
          </GlassCard>
        </div>
      </div>
    </Layout>
  )
}

export default BookingConfirmation
