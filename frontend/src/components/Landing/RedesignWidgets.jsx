import React, { useState, useEffect, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Car, MapPin, Zap, Users, Shield, ArrowRight, Star, Leaf, 
  DollarSign, Clock, ShieldCheck, Compass, HelpCircle, MessageSquare, 
  Send, AlertTriangle, CheckCircle, ChevronRight, Award, Flame,
  TrendingUp, CreditCard, CloudRain, Sun, Activity, User, ShieldAlert,
  Search, RefreshCw, Layers, Map, Eye
} from 'lucide-react'
import toast from 'react-hot-toast'
import API from '../../utils/api'

/* ==========================================================================
   1. HERO ROUTE VISUALIZATION (ANIMATED ROAD PATH & LIVE MATCHING)
   ========================================================================== */
export const HeroRouteVisual = () => {
  const [carProgress, setCarProgress] = useState(0)
  const [activeMarker, setActiveMarker] = useState(null)
  
  useEffect(() => {
    const interval = setInterval(() => {
      setCarProgress(prev => {
        const next = prev + 0.5
        if (next > 100) {
          // Trigger a soundless notification simulation
          return 0
        }
        return next
      })
    }, 40)
    return () => clearInterval(interval)
  }, [])

  // Approximate coordinate interpolation for SVG path
  // path details: M 50 150 C 150 50, 250 250, 350 150
  const getCoordinates = (p) => {
    const t = p / 100
    // Bezier formula
    const x = (1-t)*(1-t)*(1-t)*50 + 3*(1-t)*(1-t)*t*150 + 3*(1-t)*t*t*250 + t*t*t*350
    const y = (1-t)*(1-t)*(1-t)*150 + 3*(1-t)*(1-t)*t*50 + 3*(1-t)*t*t*250 + t*t*t*150
    return { x, y }
  }

  const carPos = getCoordinates(carProgress)

  return (
    <div className="relative w-full aspect-[4/3] bg-slate-950/40 border border-slate-800 rounded-[2.5rem] p-6 overflow-hidden shadow-2xl flex flex-col justify-between">
      {/* Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:24px_24px] opacity-30" />
      
      {/* Header Overlay */}
      <div className="relative z-10 flex items-center justify-between border-b border-slate-900 pb-3">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">AI Commute Matcher</span>
        </div>
        <div className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-md text-[9px] font-bold">
          94% Route Overlap Score
        </div>
      </div>

      {/* SVG Canvas Map */}
      <div className="relative w-full flex-1 flex items-center justify-center p-4">
        <svg viewBox="0 0 400 300" className="w-full h-full overflow-visible">
          {/* Main Road Path (Background Glow) */}
          <path
            d="M 50 150 C 150 50, 250 250, 350 150"
            fill="none"
            stroke="#3b82f6"
            strokeWidth="8"
            strokeLinecap="round"
            opacity="0.1"
          />
          
          {/* Main Road Path (Pulsing Dash Line) */}
          <path
            d="M 50 150 C 150 50, 250 250, 350 150"
            fill="none"
            stroke="url(#roadGrad)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray="6 4"
            className="drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]"
          />

          {/* Node A (Start) */}
          <circle cx="50" cy="150" r="8" className="fill-slate-950 stroke-emerald-500 stroke-[3] drop-shadow-[0_0_6px_rgba(16,185,129,0.5)]" />
          <text x="50" y="132" textAnchor="middle" className="fill-slate-400 font-bold text-[8px] uppercase tracking-wider">A: Origin</text>

          {/* Node B (End) */}
          <circle cx="350" cy="150" r="8" className="fill-slate-950 stroke-blue-500 stroke-[3] drop-shadow-[0_0_6px_rgba(59,130,246,0.5)]" />
          <text x="350" y="132" textAnchor="middle" className="fill-slate-400 font-bold text-[8px] uppercase tracking-wider">B: Dest</text>

          {/* Passenger Pickups Along Route */}
          <g className="cursor-pointer" onClick={() => setActiveMarker('pickup-1')}>
            <circle cx="160" cy="115" r="5" className="fill-slate-950 stroke-amber-500 stroke-2 animate-pulse" />
            <text x="160" y="105" textAnchor="middle" className="fill-amber-400 text-[6px] font-bold">Stop 1: Vellore</text>
          </g>
          <g className="cursor-pointer" onClick={() => setActiveMarker('pickup-2')}>
            <circle cx="260" cy="185" r="5" className="fill-slate-950 stroke-amber-500 stroke-2 animate-pulse" />
            <text x="260" y="200" textAnchor="middle" className="fill-amber-400 text-[6px] font-bold">Stop 2: Hosur</text>
          </g>

          {/* Vehicle moving along path */}
          <g transform={`translate(${carPos.x - 7}, ${carPos.y - 7})`}>
            <circle cx="7" cy="7" r="7" className="fill-blue-500 stroke-slate-950 stroke-2 drop-shadow-[0_0_8px_#3b82f6]" />
            {/* Direction Arrow */}
            <path d="M 5 7 L 9 7 M 7 5 L 9 7 L 7 9" fill="none" stroke="white" strokeWidth="1" strokeLinecap="round" />
          </g>

          {/* Definitions */}
          <defs>
            <linearGradient id="roadGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="50%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>
          </defs>
        </svg>

        {/* Floating Indicator */}
        <AnimatePresence>
          {carProgress > 30 && carProgress < 50 && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.8, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: -10 }}
              className="absolute top-1/3 left-1/3 bg-slate-950/95 border border-slate-800 p-3 rounded-2xl text-left space-y-1 z-20 shadow-2xl"
            >
              <div className="flex items-center gap-1 text-[9px] text-amber-400 font-bold">
                <Users className="w-3 h-3" /> Pickup: Student Rajesh
              </div>
              <p className="text-[10px] text-slate-300 font-semibold">Match similarity verified</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Floating Status Box */}
      <div className="grid grid-cols-4 gap-2 bg-slate-950/70 border border-slate-900 p-3.5 rounded-2xl">
        <div className="text-center">
          <p className="text-[8px] text-slate-500 font-bold uppercase">Fare Split</p>
          <p className="text-xs font-black text-white mt-0.5">₹840</p>
        </div>
        <div className="text-center">
          <p className="text-[8px] text-slate-500 font-bold uppercase">Time</p>
          <p className="text-xs font-black text-blue-400 mt-0.5">12 min</p>
        </div>
        <div className="text-center">
          <p className="text-[8px] text-slate-500 font-bold uppercase">Distance</p>
          <p className="text-xs font-black text-slate-200 mt-0.5">18 km</p>
        </div>
        <div className="text-center">
          <p className="text-[8px] text-slate-500 font-bold uppercase">CO₂ Saved</p>
          <p className="text-xs font-black text-emerald-400 mt-0.5">4.5 kg</p>
        </div>
      </div>
    </div>
  )
}

/* ==========================================================================
   2. LIVE PLATFORM STATS (TICKER SYSTEM WITH COUNT DRIPTS)
   ========================================================================== */
export const LiveStats = () => {
  const [stats, setStats] = useState({
    activeDrivers: 254,
    passengersOnline: 1842,
    todayTrips: 12980,
    moneySaved: 245210,
    carbonSaved: 420.5
  })

  useEffect(() => {
    const timer = setInterval(() => {
      setStats(prev => ({
        activeDrivers: Math.max(240, Math.min(270, prev.activeDrivers + (Math.random() > 0.5 ? 1 : -1))),
        passengersOnline: Math.max(1800, Math.min(1900, prev.passengersOnline + (Math.random() > 0.5 ? 4 : -3))),
        todayTrips: prev.todayTrips + 1,
        moneySaved: prev.moneySaved + Math.round(Math.random() * 50 + 20),
        carbonSaved: parseFloat((prev.carbonSaved + 0.12).toFixed(2))
      }))
    }, 3000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
      {[
        { label: 'Active Drivers', val: stats.activeDrivers, suffix: '', color: 'text-blue-500' },
        { label: 'Passengers Online', val: stats.passengersOnline, suffix: '', color: 'text-indigo-400' },
        { label: "Today's Trips", val: stats.todayTrips.toLocaleString(), suffix: '', color: 'text-purple-400' },
        { label: 'Money Saved', val: `₹${stats.moneySaved.toLocaleString()}`, suffix: '', color: 'text-emerald-400' },
        { label: 'Carbon Offset', val: `${stats.carbonSaved} kg`, suffix: '', color: 'text-teal-400' }
      ].map((item, idx) => (
        <div key={idx} className="bg-slate-900/30 border border-slate-900 p-5 rounded-2xl flex flex-col justify-between hover:border-slate-800 transition-colors">
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{item.label}</p>
          <h4 className={`text-xl font-black mt-2 tracking-tight ${item.color}`}>
            {item.val}
          </h4>
        </div>
      ))}
    </div>
  )
}

/* ==========================================================================
   3. REAL TIME MAP OVERLAY (HEATMAP & VEHICLES SIMULATOR)
   ========================================================================== */
export const InteractiveMap = () => {
  const [mapMode, setMapMode] = useState('traffic') // 'traffic' | 'heatmap' | 'vehicles'
  const [simulatedVehicles, setSimulatedVehicles] = useState([
    { id: 1, lat: 50, lng: 120, model: 'Sedan', driver: 'Arjun' },
    { id: 2, lat: 180, lng: 200, model: 'Hatchback', driver: 'Kiran' },
    { id: 3, lat: 240, lng: 80, model: 'SUV', driver: 'Priya' }
  ])

  useEffect(() => {
    const timer = setInterval(() => {
      setSimulatedVehicles(prev => prev.map(v => ({
        ...v,
        lat: Math.max(30, Math.min(270, v.lat + (Math.random() > 0.5 ? 2 : -2))),
        lng: Math.max(30, Math.min(370, v.lng + (Math.random() > 0.5 ? 2 : -2)))
      })))
    }, 1500)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="bg-slate-900/30 border border-slate-800 rounded-3xl p-6 grid lg:grid-cols-12 gap-8 text-left">
      {/* Map Control Board */}
      <div className="lg:col-span-4 space-y-6">
        <div>
          <span className="text-xs font-bold text-blue-400 uppercase tracking-widest">Live Campus Radar</span>
          <h3 className="text-2xl font-black text-white mt-1">Real-Time Routing</h3>
          <p className="text-slate-400 text-xs mt-2 leading-relaxed">
            Verify carpool availability along major college routes, access heatmaps, and track vehicle distributions.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          {[
            { id: 'traffic', label: 'Traffic Density Lanes', desc: 'Real-time road congestion logs' },
            { id: 'heatmap', label: 'Surge Demand Zones', desc: 'Funnels mapping student queues' },
            { id: 'vehicles', label: 'Active Driver Radar', desc: 'Moving vehicle telemetry tracking' }
          ].map(opt => (
            <button
              key={opt.id}
              onClick={() => setMapMode(opt.id)}
              className={`p-3.5 rounded-xl border text-left transition-all duration-300 ${
                mapMode === opt.id 
                  ? 'border-blue-500/40 bg-blue-500/5 text-white' 
                  : 'border-slate-850 hover:border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <p className="text-xs font-bold">{opt.label}</p>
              <p className="text-[10px] text-slate-500 mt-0.5">{opt.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Simulated Map Visual */}
      <div className="lg:col-span-8 bg-slate-950 border border-slate-850 rounded-2xl h-80 relative overflow-hidden flex items-center justify-center">
        {/* Glow grid background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0b0f19_1px,transparent_1px),linear-gradient(to_bottom,#0b0f19_1px,transparent_1px)] bg-[size:20px_20px] opacity-40" />

        {/* Heatmap rings */}
        {mapMode === 'heatmap' && (
          <>
            <div className="absolute top-1/4 left-1/3 w-32 h-32 bg-rose-500/10 rounded-full border border-rose-500/20 animate-ping"></div>
            <div className="absolute top-1/2 left-2/3 w-24 h-24 bg-amber-500/10 rounded-full border border-amber-500/20 animate-pulse"></div>
            <div className="absolute top-1/3 left-1/3 w-16 h-16 bg-rose-500/20 rounded-full blur-md"></div>
            <div className="absolute top-1/2 left-2/3 w-12 h-12 bg-amber-500/25 rounded-full blur-sm"></div>
            <div className="absolute top-4 right-4 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800 text-[10px] font-bold text-rose-400 flex items-center gap-1.5 z-10">
              <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-ping"></span> High Surge Campus Zones
            </div>
          </>
        )}

        {/* Traffic overlay lines */}
        {mapMode === 'traffic' && (
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 300">
            {/* Route paths */}
            <path d="M 30 50 Q 150 120 370 40" fill="none" stroke="#e11d48" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M 80 270 Q 200 150 320 280" fill="none" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" />
            <path d="M 40 180 Q 200 200 360 140" fill="none" stroke="#eab308" strokeWidth="2" strokeLinecap="round" />
            
            {/* Flow indicator dots */}
            <circle cx="160" cy="95" r="3" className="fill-rose-500 animate-ping" />
            <circle cx="210" cy="202" r="3" className="fill-yellow-500 animate-ping" />
          </svg>
        )}

        {/* Simulated vehicles */}
        {mapMode === 'vehicles' && (
          <>
            {simulatedVehicles.map(v => (
              <div 
                key={v.id}
                className="absolute w-7 h-7 rounded-xl bg-blue-600/25 border border-blue-500 flex items-center justify-center text-xs font-bold text-white shadow-lg transition-all duration-1500"
                style={{ top: `${v.lat}px`, left: `${v.lng}px` }}
                title={`${v.driver} driving ${v.model}`}
              >
                <Car className="w-3.5 h-3.5 text-blue-400" />
              </div>
            ))}
            <div className="absolute top-4 right-4 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800 text-[10px] font-bold text-blue-400 flex items-center gap-1.5 z-10">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-ping"></span> 3 Captains Nearby
            </div>
          </>
        )}

        {/* Constant Campus Landmarks */}
        <div className="absolute top-12 left-12 p-2 bg-slate-900/85 border border-slate-850 rounded-xl text-[9px] font-black text-slate-400">SRM Main Gate</div>
        <div className="absolute bottom-12 right-12 p-2 bg-slate-900/85 border border-slate-850 rounded-xl text-[9px] font-black text-slate-400">Hostel Block C</div>
      </div>
    </div>
  )
}

/* ==========================================================================
   4. SMART MATCHING PIPELINE STEPPER
   ========================================================================== */
export const SmartMatchingStepper = () => {
  const [activeStep, setActiveStep] = useState(0)

  const steps = [
    { label: 'Passenger Request', desc: 'Commuter logs location and class destination', icon: <User className="w-4 h-4" /> },
    { label: 'AI Processing', desc: 'Routing path parameters sent to match engine', icon: <Zap className="w-4 h-4" /> },
    { label: 'Route Overlap Check', desc: 'Compares geodesic stops against driver vector', icon: <Layers className="w-4 h-4" /> },
    { label: 'Match Index Score', desc: 'Grades commute overlap (e.g. 92% compatibility)', icon: <TrendingUp className="w-4 h-4" /> },
    { label: 'Driver Match Notification', desc: 'Acceptance request dispatched to Captain', icon: <Car className="w-4 h-4" /> },
    { label: 'Pickup Confirmed', desc: 'Secure PIN issued and tracking channel open', icon: <CheckCircle className="w-4 h-4" /> }
  ]

  return (
    <div className="bg-slate-900/30 border border-slate-800 rounded-3xl p-6 text-left space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <span className="text-xs font-bold text-blue-400 uppercase tracking-widest">Pipeline Lifecycle</span>
          <h3 className="text-2xl font-black text-white mt-1">Smart Match Processing</h3>
        </div>
        <button 
          onClick={() => setActiveStep(prev => (prev + 1) % steps.length)}
          className="p-2.5 bg-blue-600 hover:bg-blue-500 rounded-xl text-white flex items-center gap-1.5 text-xs font-bold transition-all active:scale-95 shadow-md shadow-blue-500/20"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Next Phase Step
        </button>
      </div>

      <div className="grid md:grid-cols-6 gap-4 relative">
        {/* Connection Line */}
        <div className="absolute top-5 left-10 right-10 h-0.5 bg-slate-850 z-0 hidden md:block"></div>
        <div 
          className="absolute top-5 left-10 h-0.5 bg-blue-500 z-0 hidden md:block transition-all duration-500" 
          style={{ width: `${(activeStep / (steps.length - 1)) * 82}%` }}
        ></div>

        {steps.map((step, idx) => {
          const isActive = idx === activeStep
          const isPassed = idx < activeStep
          return (
            <div key={idx} className="relative z-10 space-y-3 cursor-pointer" onClick={() => setActiveStep(idx)}>
              {/* Step circle */}
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm border transition-all duration-300 ${
                isActive ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20 scale-105' :
                isPassed ? 'bg-slate-950 border-emerald-500/40 text-emerald-400' :
                'bg-slate-950 border-slate-800 text-slate-500'
              }`}>
                {isPassed ? <CheckCircle className="w-5 h-5" /> : step.icon}
              </div>
              <div>
                <h4 className={`text-xs font-bold transition-colors ${isActive ? 'text-white' : isPassed ? 'text-emerald-400' : 'text-slate-400'}`}>
                  {step.label}
                </h4>
                <p className="text-[10px] text-slate-500 mt-1 leading-normal">{step.desc}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ==========================================================================
   5. MULTI-MODAL RIDE COMPARISON TABLE
   ========================================================================== */
export const RideComparison = () => {
  const [selectedTab, setSelectedTab] = useState('carpool')

  const comparisonData = {
    carpool: { name: 'Campus Carpool', price: '₹40', co2: '-0.36kg', time: '12 min', comfort: '✨ 4.8', availability: 'High' },
    bike: { name: 'Moto Share', price: '₹25', co2: '-0.10kg', time: '10 min', comfort: '✨ 4.3', availability: 'Medium' },
    taxi: { name: 'Cab Solo', price: '₹140', co2: '+1.20kg', time: '14 min', comfort: '✨ 4.9', availability: 'Low' },
    metro: { name: 'Transit Metro', price: '₹20', co2: '-0.42kg', time: '22 min', comfort: '✨ 3.8', availability: 'Fixed' },
    walking: { name: 'Walkway Path', price: '₹0', co2: '-0.50kg', time: '40 min', comfort: '✨ 4.5', availability: 'Always' }
  }

  return (
    <div className="bg-slate-900/30 border border-slate-800 rounded-3xl p-6 text-left space-y-6">
      <div>
        <span className="text-xs font-bold text-blue-400 uppercase tracking-widest">Fare Intelligence</span>
        <h3 className="text-2xl font-black text-white mt-1">Multi-Modal Cost Comparison</h3>
      </div>

      <div className="flex flex-wrap gap-2 p-1 bg-slate-950 border border-slate-900 rounded-2xl">
        {Object.keys(comparisonData).map(k => (
          <button
            key={k}
            onClick={() => setSelectedTab(k)}
            className={`flex-1 py-2 px-3 text-xs font-bold rounded-xl capitalize transition-all ${
              selectedTab === k ? 'bg-slate-900 text-white shadow border border-slate-800' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            {k}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 pt-2">
        {[
          { label: 'Passenger Split Price', val: comparisonData[selectedTab].price, color: 'text-white' },
          { label: 'CO₂ Footprint Impact', val: comparisonData[selectedTab].co2, color: comparisonData[selectedTab].co2.startsWith('-') ? 'text-emerald-400' : 'text-rose-400' },
          { label: 'Estimated Commute Time', val: comparisonData[selectedTab].time, color: 'text-slate-200' },
          { label: 'Comfort & Safety rating', val: comparisonData[selectedTab].comfort, color: 'text-yellow-500' },
          { label: 'Rider Availability Index', val: comparisonData[selectedTab].availability, color: 'text-blue-400' }
        ].map((stat, sidx) => (
          <div key={sidx} className="bg-slate-950/40 p-4 border border-slate-900 rounded-2xl flex flex-col justify-between">
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">{stat.label}</span>
            <span className={`text-base font-black mt-2 ${stat.color}`}>{stat.val}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ==========================================================================
   6. AI COST SAVINGS CHART (SVG GRAPHICS)
   ========================================================================== */
export const CostSavingsChart = () => {
  const [savingsMode, setSavingsMode] = useState('monthly') // 'weekly' | 'monthly' | 'yearly'

  const chartsData = {
    weekly: [
      { label: 'Mon', amt: 120 }, { label: 'Tue', amt: 240 }, { label: 'Wed', amt: 180 }, 
      { label: 'Thu', amt: 320 }, { label: 'Fri', amt: 280 }, { label: 'Sat', amt: 100 }, 
      { label: 'Sun', amt: 90 }
    ],
    monthly: [
      { label: 'W1', amt: 850 }, { label: 'W2', amt: 1200 }, { label: 'W3', amt: 980 }, 
      { label: 'W4', amt: 1600 }
    ],
    yearly: [
      { label: 'Q1', amt: 4800 }, { label: 'Q2', amt: 6200 }, { label: 'Q3', amt: 5100 }, 
      { label: 'Q4', amt: 8900 }
    ]
  }

  const currentData = chartsData[savingsMode]
  const maxAmt = Math.max(...currentData.map(d => d.amt), 100)
  
  const width = 400
  const height = 120
  const padding = 20
  const points = currentData.map((d, idx) => {
    const x = padding + (idx * (width - padding * 2)) / (currentData.length - 1)
    const y = height - padding - (d.amt / maxAmt) * (height - padding * 2)
    return { x, y, label: d.label, amt: d.amt }
  })
  
  const polylinePoints = points.map(p => `${p.x},${p.y}`).join(' ')

  return (
    <div className="bg-slate-900/30 border border-slate-800 rounded-3xl p-6 text-left space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <span className="text-xs font-bold text-blue-400 uppercase tracking-widest">Financial Telemetry</span>
          <h3 className="text-2xl font-black text-white mt-1">Commuter Cost Analysis</h3>
        </div>
        <div className="flex gap-1.5 p-1 bg-slate-950 rounded-xl border border-slate-900">
          {['weekly', 'monthly', 'yearly'].map(m => (
            <button
              key={m}
              onClick={() => setSavingsMode(m)}
              className={`px-3 py-1.5 text-[9px] font-extrabold uppercase rounded-lg transition-all ${
                savingsMode === m ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-slate-350'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-12 gap-6 items-center">
        {/* SVG Drawing Column */}
        <div className="md:col-span-8 bg-slate-950 p-4 border border-slate-900 rounded-2xl">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-32 overflow-visible">
            {/* Definition for gradients */}
            <defs>
              <linearGradient id="curveGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="strokeGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#10b981" />
              </linearGradient>
            </defs>

            {/* Grid Line */}
            <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#0f172a" strokeWidth="1" />
            <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="#0f172a" strokeDasharray="3 3" strokeWidth="1" />

            {/* Filled Area */}
            {points.length > 1 && (
              <path
                d={`M ${points[0].x} ${height - padding} 
                   L ${points.map(p => `${p.x} ${p.y}`).join(' L ')} 
                   L ${points[points.length - 1].x} ${height - padding} Z`}
                fill="url(#curveGrad)"
              />
            )}

            {/* Glowing Stroke */}
            {points.length > 1 && (
              <polyline
                fill="none"
                stroke="url(#strokeGrad)"
                strokeWidth="2.5"
                points={polylinePoints}
                className="drop-shadow-[0_2px_8px_rgba(59,130,246,0.4)]"
              />
            )}

            {/* Data Dots */}
            {points.map((p, idx) => (
              <circle
                key={idx}
                cx={p.x}
                cy={p.y}
                r="4.5"
                className="fill-blue-500 stroke-slate-950 stroke-[2] cursor-pointer hover:r-6 transition-all"
              />
            ))}
          </svg>

          {/* Labels Row */}
          <div className="flex justify-between px-3 mt-1.5 text-[8px] font-bold text-slate-500 uppercase tracking-widest">
            {points.map((p, idx) => (
              <span key={idx}>{p.label}</span>
            ))}
          </div>
        </div>

        {/* Aggregates Description Column */}
        <div className="md:col-span-4 space-y-4">
          <div className="p-4 bg-slate-950/40 border border-slate-900 rounded-xl">
            <p className="text-[9px] text-slate-500 font-bold uppercase">Estimated Savings</p>
            <h4 className="text-2xl font-black text-emerald-400 mt-1">
              ₹{savingsMode === 'weekly' ? '1,420' : savingsMode === 'monthly' ? '4,630' : '55,400'}
            </h4>
            <p className="text-[10px] text-slate-400 mt-1 leading-normal">
              Based on active daily commutes compared to solo cab fares.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400">
            <div className="bg-slate-950/40 p-3 border border-slate-900 rounded-xl">
              <span className="text-[8px] text-slate-500 uppercase font-bold block">Fuel Saved</span>
              <span className="font-extrabold text-slate-200 mt-0.5 inline-block">18.5 Liters</span>
            </div>
            <div className="bg-slate-950/40 p-3 border border-slate-900 rounded-xl">
              <span className="text-[8px] text-slate-500 uppercase font-bold block">Parking Fees</span>
              <span className="font-extrabold text-slate-200 mt-0.5 inline-block">₹450 Saved</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ==========================================================================
   7. ECO DASHBOARD WIDGET & GAMIFICATION PANEL (COMBINED PROGRESS/MISSIONS)
   ========================================================================== */
export const EcoDashboardWidget = () => {
  const [streak, setStreak] = useState(5)
  const [points, setPoints] = useState(380)

  return (
    <div className="bg-slate-900/30 border border-slate-800 rounded-3xl p-6 text-left space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-bold text-blue-400 uppercase tracking-widest">Sustainability Dashboard</span>
          <h3 className="text-2xl font-black text-white mt-1">Eco Impact & Gamification</h3>
        </div>
        <div className="flex items-center gap-1.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 px-3 py-1.5 rounded-full text-xs font-bold animate-pulse">
          <Flame className="w-4 h-4 fill-amber-500/20" /> {streak} Day Streak
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Circular CO2 prevented progress */}
        <div className="bg-slate-950/40 border border-slate-900 p-5 rounded-2xl text-center space-y-3 flex flex-col justify-between">
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Carbon Offset Gauge</p>
          <div className="relative w-28 h-28 mx-auto flex items-center justify-center">
            {/* SVG Circle progress */}
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="56" cy="56" r="48" stroke="#0f172a" strokeWidth="6" fill="transparent" />
              <circle cx="56" cy="56" r="48" stroke="#10b981" strokeWidth="6" fill="transparent" 
                strokeDasharray={2 * Math.PI * 48}
                strokeDashoffset={2 * Math.PI * 48 * (1 - 0.72)}
                strokeLinecap="round"
                className="drop-shadow-[0_0_8px_rgba(16,185,129,0.4)]"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-xl font-black text-white">45.2</span>
              <span className="text-[9px] text-slate-500 font-bold uppercase">kg CO₂</span>
            </div>
          </div>
          <Badge className="bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 mx-auto px-3 py-1 font-bold text-[10px]">
            🌱 Carbon Zero Hero
          </Badge>
        </div>

        {/* Level XP & Leaderboard */}
        <div className="bg-slate-950/40 border border-slate-900 p-5 rounded-2xl space-y-4 flex flex-col justify-between">
          <div className="space-y-1">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Eco Rank Level</p>
            <div className="flex justify-between items-baseline pt-1">
              <h4 className="text-lg font-black text-white">Green Warrior</h4>
              <span className="text-xs font-bold text-slate-500">Lvl 4</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-[10px] font-bold text-slate-400">
              <span>{points} / 500 XP</span>
              <span className="text-blue-400">120 XP to Level 5</span>
            </div>
            <div className="w-full bg-slate-900 border border-slate-800 rounded-full h-2 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-500 to-indigo-500 h-full rounded-full" style={{ width: `${(points/500)*100}%` }}></div>
            </div>
          </div>

          <div className="border-t border-slate-900 pt-3 flex justify-between text-xs">
            <div>
              <p className="text-[9px] text-slate-500 font-bold uppercase">Leaderboard</p>
              <p className="font-extrabold text-slate-200 mt-0.5">Rank #12 on Campus</p>
            </div>
            <div className="text-right">
              <p className="text-[9px] text-slate-500 font-bold uppercase">Reward Coins</p>
              <p className="font-extrabold text-amber-400 mt-0.5">180 Coins</p>
            </div>
          </div>
        </div>

        {/* Daily Challenges */}
        <div className="bg-slate-950/40 border border-slate-900 p-5 rounded-2xl space-y-3 flex flex-col justify-between">
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Active Challenges</p>
          
          <div className="space-y-2.5">
            {[
              { task: 'Carpool to Campus before 10 AM', xp: '+40 XP', done: true },
              { task: 'Refer 1 classmate to sign up', xp: '+100 XP', done: false },
              { task: 'Complete a 3-day carpool streak', xp: '+80 XP', done: false }
            ].map((mission, idx) => (
              <div key={idx} className="flex items-center justify-between gap-3 p-2 bg-slate-900/40 border border-slate-850 rounded-xl">
                <div className="flex items-start gap-2">
                  <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                    mission.done ? 'bg-emerald-500 border-emerald-400 text-white' : 'border-slate-800'
                  }`}>
                    {mission.done && '✓'}
                  </span>
                  <span className={`text-[10px] ${mission.done ? 'text-slate-500 line-through' : 'text-slate-300'}`}>
                    {mission.task}
                  </span>
                </div>
                <span className="text-[9px] font-black text-blue-400 shrink-0">{mission.xp}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ==========================================================================
   8. SMART SAFETY CENTER
   ========================================================================== */
export const SmartSafetyPanel = () => {
  const [womenSafety, setWomenSafety] = useState(false)
  const [nightMode, setNightMode] = useState(true)

  return (
    <div className="bg-slate-900/30 border border-slate-800 rounded-3xl p-6 text-left space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-bold text-blue-400 uppercase tracking-widest">Enforcement Center</span>
          <h3 className="text-2xl font-black text-white mt-1">Smart Safety Shield</h3>
        </div>
        <div className="bg-blue-600/10 text-blue-400 border border-blue-500/20 px-3.5 py-1 rounded-full text-xs font-bold flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4" /> 256-Bit Encrypted
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Toggle Switches */}
        <div className="space-y-4">
          <div className="p-4 bg-slate-950/40 border border-slate-900 rounded-2xl flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                <Users className="w-4 h-4 text-pink-400" /> Women Safety Filter
              </h4>
              <p className="text-[10px] text-slate-500 max-w-[200px]">
                Restricts carpool matches strictly to verified female passengers/drivers.
              </p>
            </div>
            <button
              onClick={() => {
                setWomenSafety(!womenSafety)
                toast.success(womenSafety ? 'Women Safety Mode deactivated' : 'Women Safety Mode activated!')
              }}
              className={`w-11 h-6 rounded-full p-1 transition-colors duration-300 ${
                womenSafety ? 'bg-pink-500' : 'bg-slate-850'
              }`}
            >
              <div className={`w-4 h-4 bg-white rounded-full transition-transform duration-300 transform ${
                womenSafety ? 'translate-x-5' : 'translate-x-0'
              }`}></div>
            </button>
          </div>

          <div className="p-4 bg-slate-950/40 border border-slate-900 rounded-2xl flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-indigo-400" /> Night Commute Lock
              </h4>
              <p className="text-[10px] text-slate-500 max-w-[200px]">
                Enforces emergency contacts sharing and PIN verifications for bookings post 8:00 PM.
              </p>
            </div>
            <button
              onClick={() => {
                setNightMode(!nightMode)
                toast.success(nightMode ? 'Night Lock deactivated' : 'Night Lock activated')
              }}
              className={`w-11 h-6 rounded-full p-1 transition-colors duration-300 ${
                nightMode ? 'bg-indigo-600' : 'bg-slate-850'
              }`}
            >
              <div className={`w-4 h-4 bg-white rounded-full transition-transform duration-300 transform ${
                nightMode ? 'translate-x-5' : 'translate-x-0'
              }`}></div>
            </button>
          </div>
        </div>

        {/* Safety Ratings Metrics */}
        <div className="bg-slate-950/40 border border-slate-900 p-5 rounded-2xl space-y-4">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Verification Standards</h4>
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-2.5 bg-slate-900/40 border border-slate-850 rounded-xl">
              <span className="text-slate-400">AI Face Recognition Match</span>
              <span className="font-bold text-emerald-400">99.8% Accuracy</span>
            </div>
            <div className="flex items-center justify-between p-2.5 bg-slate-900/40 border border-slate-850 rounded-xl">
              <span className="text-slate-400">Driver License Verification</span>
              <span className="font-bold text-emerald-400">Double Checked</span>
            </div>
            <div className="flex items-center justify-between p-2.5 bg-slate-900/40 border border-slate-850 rounded-xl">
              <span className="text-slate-400">SOS Direct Dial Integration</span>
              <span className="font-bold text-blue-400">SMS + Socket Alert</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ==========================================================================
   9. FARE ESTIMATOR MULTIPLIER PANEL
   ========================================================================== */
export const FareEstimatorPanel = () => {
  const [traffic, setTraffic] = useState(1.2) // 1.0, 1.2, 1.5
  const [weather, setWeather] = useState('sunny') // 'sunny' | 'rainy' | 'stormy'

  const baseFare = 50
  const distance = 10.5
  const rates = { sunny: 1.0, rainy: 1.25, stormy: 1.4 }
  const totalFare = Math.round((baseFare + distance * 18) * traffic * rates[weather])

  return (
    <div className="bg-slate-900/30 border border-slate-800 rounded-3xl p-6 text-left space-y-6">
      <div>
        <span className="text-xs font-bold text-blue-400 uppercase tracking-widest">Billing Estimator</span>
        <h3 className="text-2xl font-black text-white mt-1">AI Fare Predictions</h3>
      </div>

      <div className="grid md:grid-cols-12 gap-6 items-center">
        {/* Modifiers inputs */}
        <div className="md:col-span-6 space-y-5">
          <div className="space-y-2">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Traffic Density Factor</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { factor: 1.0, label: 'Low Congestion' },
                { factor: 1.2, label: 'Moderate Flow' },
                { factor: 1.5, label: 'Heavy Jam' }
              ].map(t => (
                <button
                  key={t.factor}
                  onClick={() => setTraffic(t.factor)}
                  className={`p-3 rounded-xl border text-[10px] font-bold text-center capitalize transition-all ${
                    traffic === t.factor 
                      ? 'border-blue-500/40 bg-blue-500/5 text-white' 
                      : 'border-slate-850 hover:border-slate-800 text-slate-400'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Weather Conditions</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'sunny', label: 'Clear Skies', icon: <Sun className="w-4 h-4 text-amber-400" /> },
                { id: 'rainy', label: 'Heavy Rain', icon: <CloudRain className="w-4 h-4 text-blue-400" /> },
                { id: 'stormy', label: 'Thunderstorms', icon: <CloudRain className="w-4 h-4 text-indigo-400 animate-bounce" /> }
              ].map(w => (
                <button
                  key={w.id}
                  onClick={() => setWeather(w.id)}
                  className={`p-3 rounded-xl border text-[10px] font-bold flex flex-col items-center gap-1.5 justify-center transition-all ${
                    weather === w.id 
                      ? 'border-blue-500/40 bg-blue-500/5 text-white' 
                      : 'border-slate-850 hover:border-slate-800 text-slate-400'
                  }`}
                >
                  {w.icon}
                  {w.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Fare results box */}
        <div className="md:col-span-6 bg-slate-950 p-5 border border-slate-900 rounded-2xl text-center space-y-4 relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-28 h-28 bg-blue-600/5 rounded-full blur-xl"></div>
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Calculated Route Fare</p>
            <h2 className="text-4xl font-extrabold text-white mt-1">₹{totalFare}</h2>
            <p className="text-[10px] text-slate-500 mt-1">Estimated for 10.5 km ride</p>
          </div>

          <div className="border-t border-slate-900 pt-4 grid grid-cols-2 gap-4 text-[10px] text-slate-400">
            <div>
              <p className="text-slate-500 uppercase font-bold">Suggested Departure</p>
              <p className="font-extrabold text-slate-200 mt-0.5">4:15 PM (Save 15 min)</p>
            </div>
            <div>
              <p className="text-slate-500 uppercase font-bold">Base Distance Charge</p>
              <p className="font-extrabold text-slate-200 mt-0.5">₹189</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ==========================================================================
   10. INTERACTIVE DASHBOARD SIMULATOR SWITCHER (PASSENGER / DRIVER / ADMIN)
   ========================================================================== */
export const DashboardSimulator = () => {
  const [activePersona, setActivePersona] = useState('passenger')

  return (
    <div className="bg-slate-900/30 border border-slate-800 rounded-3xl p-6 text-left space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <span className="text-xs font-bold text-blue-400 uppercase tracking-widest">Interactive Simulator</span>
          <h3 className="text-2xl font-black text-white mt-1">Live Platform Preview</h3>
        </div>
        <div className="flex p-1 bg-slate-950 rounded-xl border border-slate-900">
          {[
            { id: 'passenger', label: 'Passenger Console' },
            { id: 'driver', label: 'Driver Dashboard' },
            { id: 'admin', label: 'Admin Terminal' }
          ].map(p => (
            <button
              key={p.id}
              onClick={() => setActivePersona(p.id)}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                activePersona === p.id ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-350'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-slate-950 p-6 border border-slate-850 rounded-2xl min-h-64 flex flex-col justify-between">
        {activePersona === 'passenger' && (
          <div className="space-y-6 animate-fade-in text-left">
            <div className="flex items-center justify-between border-b border-slate-900 pb-3">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <User className="w-4 h-4 text-blue-400" /> Passenger Activity Overview
              </h4>
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
                Active Commuter
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-900/40 p-4 border border-slate-900 rounded-xl">
                <span className="text-[8px] text-slate-500 uppercase font-bold">Upcoming Trips</span>
                <p className="text-base font-bold text-white mt-1">Tomorrow, 9:00 AM</p>
              </div>
              <div className="bg-slate-900/40 p-4 border border-slate-900 rounded-xl">
                <span className="text-[8px] text-slate-500 uppercase font-bold">Spent this month</span>
                <p className="text-base font-bold text-white mt-1">₹1,840</p>
              </div>
              <div className="bg-slate-900/40 p-4 border border-slate-900 rounded-xl">
                <span className="text-[8px] text-slate-500 uppercase font-bold">Total Rides</span>
                <p className="text-base font-bold text-white mt-1">12 completed</p>
              </div>
              <div className="bg-slate-900/40 p-4 border border-slate-900 rounded-xl">
                <span className="text-[8px] text-slate-500 uppercase font-bold">Carbon Prevented</span>
                <p className="text-base font-bold text-emerald-400 mt-1">5.2 kg CO₂</p>
              </div>
            </div>

            <div className="p-4 bg-slate-900/30 border border-slate-900 rounded-xl space-y-2">
              <p className="text-xs text-slate-300 font-bold">Saved Locations shortcuts</p>
              <div className="flex gap-2 text-[10px]">
                <span className="px-2.5 py-1 bg-slate-950 border border-slate-850 text-slate-400 rounded-lg">🏠 Home (Central Chennai)</span>
                <span className="px-2.5 py-1 bg-slate-950 border border-slate-850 text-slate-400 rounded-lg">🎓 Campus (SRM Main Block)</span>
              </div>
            </div>
          </div>
        )}

        {activePersona === 'driver' && (
          <div className="space-y-6 animate-fade-in text-left">
            <div className="flex items-center justify-between border-b border-slate-900 pb-3">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Car className="w-4 h-4 text-emerald-400" /> Driver Earnings Console
              </h4>
              <span className="text-[10px] bg-green-500/15 text-green-400 border border-green-500/20 px-2.5 py-0.5 rounded-full">
                Online Mode
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-900/40 p-4 border border-slate-900 rounded-xl">
                <span className="text-[8px] text-slate-500 uppercase font-bold">Today's Earnings</span>
                <p className="text-base font-bold text-emerald-400 mt-1">₹850</p>
              </div>
              <div className="bg-slate-900/40 p-4 border border-slate-900 rounded-xl">
                <span className="text-[8px] text-slate-500 uppercase font-bold">Acceptance index</span>
                <p className="text-base font-bold text-white mt-1">98% (High)</p>
              </div>
              <div className="bg-slate-900/40 p-4 border border-slate-900 rounded-xl">
                <span className="text-[8px] text-slate-500 uppercase font-bold">Active Hours</span>
                <p className="text-base font-bold text-white mt-1">8.5 hours</p>
              </div>
              <div className="bg-slate-900/40 p-4 border border-slate-900 rounded-xl">
                <span className="text-[8px] text-slate-500 uppercase font-bold">Profit Graph Index</span>
                <p className="text-base font-bold text-blue-400 mt-1">₹3,420 / week</p>
              </div>
            </div>

            <div className="p-4 bg-slate-900/30 border border-slate-900 rounded-xl flex items-center justify-between text-xs">
              <span className="text-slate-400">Current Driving Performance Rating</span>
              <span className="font-extrabold text-yellow-500">⭐ 4.9 Rating</span>
            </div>
          </div>
        )}

        {activePersona === 'admin' && (
          <div className="space-y-6 animate-fade-in text-left">
            <div className="flex items-center justify-between border-b border-slate-900 pb-3">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-purple-400" /> Administrative Dashboard Terminal
              </h4>
              <span className="text-[10px] bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2.5 py-0.5 rounded-full">
                System OK
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-900/40 p-4 border border-slate-900 rounded-xl">
                <span className="text-[8px] text-slate-500 uppercase font-bold">Active Servers</span>
                <p className="text-base font-bold text-emerald-400 mt-1">3 Node Instances</p>
              </div>
              <div className="bg-slate-900/40 p-4 border border-slate-900 rounded-xl">
                <span className="text-[8px] text-slate-500 uppercase font-bold">AI Fraud Alert queue</span>
                <p className="text-base font-bold text-slate-200 mt-1">0 Flagged Cases</p>
              </div>
              <div className="bg-slate-900/40 p-4 border border-slate-900 rounded-xl">
                <span className="text-[8px] text-slate-500 uppercase font-bold">Platform Revenue</span>
                <p className="text-base font-bold text-white mt-1">₹85,420 (Split)</p>
              </div>
              <div className="bg-slate-900/40 p-4 border border-slate-900 rounded-xl">
                <span className="text-[8px] text-slate-500 uppercase font-bold">Active Map Congestion</span>
                <p className="text-base font-bold text-amber-400 mt-1">SRM Area Medium</p>
              </div>
            </div>

            <div className="p-4 bg-slate-900/30 border border-slate-900 rounded-xl flex items-center justify-between text-xs text-rose-400">
              <span className="flex items-center gap-1.5"><ShieldAlert className="w-4 h-4" /> System Complaint logs</span>
              <span className="font-extrabold uppercase">0 Pending Complaints</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

/* ==========================================================================
   11. FLOATING AI CHATBOT ASSISTANT
   ========================================================================== */
export const FloatingChatBot = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [chatHistory, setChatHistory] = useState([
    { role: 'ai', text: 'Hello! I am your GoRide Assistant. Ask me about routes, pricing, or emergency SOS safety!' }
  ])

  const botQueries = [
    { q: 'How does route matching work?', a: 'We track the driver\'s actual path, then match pickups directly along their lane so they do not deviate!' },
    { q: 'Is my campus route verified?', a: 'Yes! We lock registrations to university domains. You are sharing rides strictly with fellow students.' },
    { q: 'How does payment split happen?', a: 'Split fare is automatically deducted from your GoRide Wallet upon reaching Node B.' }
  ]

  const handleQueryClick = (q, a) => {
    setChatHistory(prev => [
      ...prev,
      { role: 'user', text: q },
      { role: 'ai', text: a }
    ])
  }

  return (
    <div className="fixed bottom-6 right-6 z-[999]">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="w-80 bg-slate-950 border border-slate-850 rounded-[2rem] shadow-2xl p-5 mb-4 flex flex-col justify-between text-left space-y-4"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-900 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-blue-600/10 rounded-lg text-blue-400">
                  <Compass className="w-4 h-4 animate-spin-slow" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-white">GoRide Smart Agent</h4>
                  <span className="text-[9px] text-slate-500 font-bold uppercase">Online & Active</span>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            {/* Chat Body */}
            <div className="flex-1 max-h-48 overflow-y-auto space-y-3 p-1">
              {chatHistory.map((chat, idx) => (
                <div key={idx} className={`flex ${chat.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`p-3 rounded-2xl text-[10px] leading-relaxed max-w-[85%] ${
                    chat.role === 'user' 
                      ? 'bg-blue-600 text-white rounded-tr-none' 
                      : 'bg-slate-900 border border-slate-850 text-slate-300 rounded-tl-none'
                  }`}>
                    {chat.text}
                  </div>
                </div>
              ))}
            </div>

            {/* Predefined Quick Questions */}
            <div className="space-y-1.5">
              <p className="text-[8px] text-slate-500 font-bold uppercase tracking-wider mb-1">Click to Ask</p>
              {botQueries.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => handleQueryClick(item.q, item.a)}
                  className="w-full p-2 bg-slate-900/30 border border-slate-900 hover:border-blue-500/20 text-left text-[9px] text-slate-400 hover:text-white rounded-xl truncate block transition-colors"
                >
                  {item.q}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Icon */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-2xl hover:scale-105 active:scale-95 transition-transform"
      >
        <MessageSquare className="w-6 h-6" />
      </button>
    </div>
  )
}

/* ==========================================================================
   HELPER INTERNAL COMPONENTS (BADGE CLASS COMPATIBILITY)
   ========================================================================== */
const Badge = ({ children, className = '' }) => {
  return (
    <span className={`inline-block font-extrabold tracking-wider rounded text-[9px] uppercase ${className}`}>
      {children}
    </span>
  )
}
