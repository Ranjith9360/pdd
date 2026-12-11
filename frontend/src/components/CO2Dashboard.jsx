import React from 'react'
import { Leaf, Award, ShieldAlert, Sparkles, TrendingUp } from 'lucide-react'
import { GlassCard, Badge } from './Common'

const CO2Dashboard = ({ sustainability = { co2SavedKg: 0, ecoPoints: 0 } }) => {
  const co2 = sustainability.co2SavedKg || 0
  const points = sustainability.ecoPoints || 0
  const treesEquivalent = parseFloat((co2 / 21.7).toFixed(2)) // average mature tree absorbs 21.7kg CO2/year

  // Determine Level and Rank
  let rank = 'Eco Cadet'
  let rankColor = 'text-blue-400 bg-blue-500/10 border-blue-500/20'
  let nextRank = 'Green Commuter'
  let targetCo2 = 10
  let progress = Math.min(100, (co2 / targetCo2) * 105)

  if (co2 >= 50) {
    rank = 'Carbon Zero Hero'
    rankColor = 'text-amber-400 bg-amber-500/10 border-amber-500/20 animate-pulse'
    nextRank = 'Ultimate Saver'
    targetCo2 = 100
    progress = Math.min(100, (co2 / targetCo2) * 100)
  } else if (co2 >= 20) {
    rank = 'Carbon Reducer'
    rankColor = 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
    nextRank = 'Carbon Zero Hero'
    targetCo2 = 50
    progress = Math.min(100, (co2 / targetCo2) * 100)
  } else if (co2 >= 10) {
    rank = 'Green Commuter'
    rankColor = 'text-green-400 bg-green-500/10 border-green-500/20'
    nextRank = 'Carbon Reducer'
    targetCo2 = 20
    progress = Math.min(100, (co2 / targetCo2) * 100)
  }

  return (
    <GlassCard className="relative overflow-hidden border border-emerald-500/20 shadow-emerald-500/5 p-6 rounded-3xl space-y-6">
      {/* Glow Effect */}
      <div className="absolute -top-10 -left-10 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl"></div>
      
      {/* Title & Rank badge */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-500/10 p-2.5 rounded-xl border border-emerald-500/20">
            <Leaf className="w-5 h-5 text-emerald-400 animate-bounce" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Green Footprint</h3>
            <p className="text-[10px] text-slate-500">Live Campus CO₂ Impact Tracker</p>
          </div>
        </div>
        <Badge variant="primary" className={`px-2.5 py-1 text-xs border ${rankColor}`}>
          {rank}
        </Badge>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-4">
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">CO₂ Prevented</p>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-black text-emerald-400">{co2}</span>
            <span className="text-xs font-bold text-slate-500">kg</span>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-4">
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Eco Points</p>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-black text-emerald-400">{points}</span>
            <span className="text-xs font-bold text-slate-500">XP</span>
          </div>
        </div>
      </div>

      {/* Progress towards next Rank */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs font-semibold">
          <span className="text-slate-400">Next Rank: {nextRank}</span>
          <span className="text-emerald-400">{co2.toFixed(1)} / {targetCo2} kg</span>
        </div>
        <div className="w-full bg-slate-900 rounded-full h-2.5 overflow-hidden border border-slate-800">
          <div 
            className="bg-gradient-to-r from-emerald-500 to-green-400 h-full rounded-full transition-all duration-1000"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Sustainability equivalence message */}
      <div className="pt-3 border-t border-slate-900/60 flex items-start gap-3">
        <div className="bg-emerald-500/10 p-1.5 rounded-lg text-emerald-400 mt-0.5">
          <Sparkles className="w-4 h-4" />
        </div>
        <div>
          <p className="text-xs text-slate-300 font-medium">
            You've matched the filtering capacity of <span className="text-emerald-400 font-bold">{treesEquivalent || 0.1} trees</span> this year!
          </p>
          <p className="text-[10px] text-slate-500 mt-1">
            By matching carpools with fellow college students, you reduce campus traffic congestion and particulate matter.
          </p>
        </div>
      </div>
    </GlassCard>
  )
}

export default CO2Dashboard;
