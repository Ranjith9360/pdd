import React from 'react'
import { TrendingUp, Clock, Award, Star, ArrowUpRight } from 'lucide-react'
import { GlassCard } from './Common'

const DriverAnalytics = ({ analytics }) => {
  const { totalEarnings = 380, totalRides = 3, activeHours = 2.4, weeklyEarnings = [] } = analytics || {}

  // Find max earnings for scale calculation
  const maxAmt = Math.max(...weeklyEarnings.map(w => w.amount), 100)
  
  // Chart parameters
  const chartHeight = 80
  const chartWidth = 320
  const padding = 20
  const points = weeklyEarnings.map((w, idx) => {
    const x = padding + (idx * (chartWidth - padding * 2)) / (weeklyEarnings.length - 1)
    const y = chartHeight - padding - (w.amount / maxAmt) * (chartHeight - padding * 2)
    return { x, y, day: w.day, amount: w.amount }
  })

  // SVG Polyline points string
  const polylinePoints = points.map(p => `${p.x},${p.y}`).join(' ')

  return (
    <div className="space-y-4">
      {/* Stats Breakdown Row */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-4 bg-slate-900/40 border border-slate-900 rounded-2xl">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-slate-500 font-bold uppercase">Earnings</span>
            <TrendingUp className="w-3.5 h-3.5 text-blue-400" />
          </div>
          <p className="text-lg font-black text-white mt-1">₹{totalEarnings}</p>
        </div>

        <div className="p-4 bg-slate-900/40 border border-slate-900 rounded-2xl">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-slate-500 font-bold uppercase">Rides</span>
            <Award className="w-3.5 h-3.5 text-blue-400" />
          </div>
          <p className="text-lg font-black text-white mt-1">{totalRides}</p>
        </div>

        <div className="p-4 bg-slate-900/40 border border-slate-900 rounded-2xl">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-slate-500 font-bold uppercase">Hours</span>
            <Clock className="w-3.5 h-3.5 text-blue-400" />
          </div>
          <p className="text-lg font-black text-white mt-1">{activeHours}h</p>
        </div>
      </div>

      {/* SVG Analytical Line Chart */}
      <GlassCard className="border border-slate-800 p-5 rounded-2xl relative overflow-hidden">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Earnings Analytics</h4>
            <p className="text-[10px] text-slate-500 mt-0.5">Weekly revenue progression</p>
          </div>
          <span className="text-[10px] font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full flex items-center gap-1">
            +18% Growth <ArrowUpRight className="w-2.5 h-2.5" />
          </span>
        </div>

        {/* SVG Drawing */}
        <div className="relative">
          <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-24 overflow-visible">
            {/* Grid Lines */}
            <line x1={padding} y1={chartHeight - padding} x2={chartWidth - padding} y2={chartHeight - padding} stroke="#1e293b" strokeWidth={1} />
            <line x1={padding} y1={padding} x2={chartWidth - padding} y2={padding} stroke="#1e293b" strokeDasharray="3 3" strokeWidth={1} />

            {/* Neon Area Under Curve */}
            {points.length > 1 && (
              <path
                d={`M ${points[0].x} ${chartHeight - padding} 
                   L ${points.map(p => `${p.x} ${p.y}`).join(' L ')} 
                   L ${points[points.length - 1].x} ${chartHeight - padding} Z`}
                fill="url(#chartGrad)"
                opacity="0.15"
              />
            )}

            {/* Glowing Neon Line */}
            {points.length > 1 && (
              <polyline
                fill="none"
                stroke="url(#lineGrad)"
                strokeWidth="2.5"
                points={polylinePoints}
                className="drop-shadow-[0_2px_8px_rgba(59,130,246,0.5)]"
              />
            )}

            {/* Nodes/Dots */}
            {points.map((p, idx) => (
              <g key={idx} className="group cursor-pointer">
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="4.5"
                  className="fill-blue-500 stroke-slate-950 stroke-[2] hover:r-6 transition-all duration-300"
                />
                {/* Micro Tooltip on Hover (simulated in CSS/SVG text) */}
                <text
                  x={p.x}
                  y={p.y - 8}
                  textAnchor="middle"
                  className="fill-white text-[8px] font-bold opacity-0 hover:opacity-100 transition-opacity bg-slate-900"
                >
                  ₹{p.amount}
                </text>
              </g>
            ))}

            {/* Definitions for Gradients */}
            <defs>
              <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#6366f1" />
              </linearGradient>
            </defs>
          </svg>

          {/* X Axis Labels */}
          <div className="flex justify-between px-2.5 mt-2 text-[9px] font-bold text-slate-500 uppercase">
            {points.map((p, idx) => (
              <span key={idx}>{p.day}</span>
            ))}
          </div>
        </div>
      </GlassCard>
    </div>
  )
}

export default DriverAnalytics;
