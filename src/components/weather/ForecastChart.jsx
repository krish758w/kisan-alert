import React, { useMemo } from 'react'
import { LineChart, CloudRain } from 'lucide-react'

export default function ForecastChart({ daily }) {
  const week = daily || []
  const W = 700
  const H = 220
  const P = 40

  const { maxT, minT, hiPath, loPath, areaPath, peakDay } = useMemo(() => {
    if (week.length === 0) {
      return { maxT: 35, minT: 15, hiPath: '', loPath: '', areaPath: '', peakDay: null }
    }
    const maxVal = Math.max(...week.map((w) => w.hi)) + 2
    const minVal = Math.min(...week.map((w) => w.lo)) - 2
    const denomX = Math.max(week.length - 1, 1)
    const denomY = Math.max(maxVal - minVal, 1)

    const sx = (i) => P + (i * (W - P * 2)) / denomX
    const sy = (t) => H - P - ((t - minVal) / denomY) * (H - P * 2)

    const hi = week.map((w, i) => `${i === 0 ? 'M' : 'L'} ${sx(i)} ${sy(w.hi)}`).join(' ')
    const lo = week.map((w, i) => `${i === 0 ? 'M' : 'L'} ${sx(i)} ${sy(w.lo)}`).join(' ')
    const area = `${hi} L ${sx(week.length - 1)} ${H - P} L ${sx(0)} ${H - P} Z`
    const peak = week.reduce((best, item) => (item.rain > best.rain ? item : best), week[0])

    return { maxT: maxVal, minT: minVal, hiPath: hi, loPath: lo, areaPath: area, peakDay: peak }
  }, [week])

  if (week.length === 0) return null

  const denomX = Math.max(week.length - 1, 1)
  const denomY = Math.max(maxT - minT, 1)
  const scaleX = (i) => P + (i * (W - P * 2)) / denomX
  const scaleY = (t) => H - P - ((t - minT) / denomY) * (H - P * 2)

  return (
    <div className="glass rounded-3xl p-6">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 grid place-items-center shadow-md">
            <LineChart className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-brand-600">7 Day Forecast</div>
            <h3 className="font-bold text-slate-900">Temperature & Rainfall Outlook</h3>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <Legend color="#1a663b" label="High °C" />
          <Legend color="#82d19f" label="Low °C" dashed />
          <Legend color="#38bdf8" label="Rain %" bar />
        </div>
      </div>

      {/* Chart */}
      <div className="mt-6 overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[560px] h-56">
          <defs>
            <linearGradient id="areaG" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#4fb877" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#4fb877" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* grid */}
          {[0, 1, 2, 3].map((i) => {
            const y = P + i * ((H - P * 2) / 3)
            return <line key={i} x1={P} x2={W - P} y1={y} y2={y} stroke="rgba(15,23,42,0.06)" strokeDasharray="4 4" />
          })}

          {/* rain bars */}
          {week.map((w, i) => {
            const x = scaleX(i) - 10
            const barH = (w.rain / 100) * (H - P * 2) * 0.55
            const y = H - P - barH
            return <rect key={w.date || i} x={x} y={y} width="20" height={barH} rx="6" fill="url(#areaG)" stroke="#38bdf8" strokeOpacity="0.4" />
          })}

          {/* area */}
          <path d={areaPath} fill="url(#areaG)" />

          {/* low line dashed */}
          <path d={loPath} fill="none" stroke="#82d19f" strokeWidth="3" strokeDasharray="6 6" strokeLinecap="round" />
          {/* high line */}
          <path d={hiPath} fill="none" stroke="#1a663b" strokeWidth="3.5" strokeLinecap="round" />

          {/* points */}
          {week.map((w, i) => (
            <g key={w.date || i}>
              <circle cx={scaleX(i)} cy={scaleY(w.hi)} r="5" fill="#fff" stroke="#1a663b" strokeWidth="3" />
              <circle cx={scaleX(i)} cy={scaleY(w.lo)} r="4" fill="#fff" stroke="#82d19f" strokeWidth="2.5" />
              <text x={scaleX(i)} y={scaleY(w.hi) - 12} textAnchor="middle" fontSize="11" fontWeight="800" fill="#1a663b">{w.hi}°</text>
              <text x={scaleX(i)} y={H - 8} textAnchor="middle" fontSize="12" fontWeight="700" fill="#64748b">{w.shortDay}</text>
            </g>
          ))}
        </svg>
      </div>

      {peakDay && (
        <div className="mt-4 flex items-center gap-2 text-xs text-slate-500 justify-end">
          <CloudRain className="w-4 h-4 text-sky-500" />
          Peak rainfall: <b className="text-slate-700">{peakDay.shortDay} ({peakDay.rain}% · {peakDay.precipSum} mm)</b> ·{' '}
          {peakDay.rain >= 50 ? 'Plan indoor tasks' : 'Low rain risk'}
        </div>
      )}
    </div>
  )
}

function Legend({ color, label, dashed, bar }) {
  return (
    <div className="flex items-center gap-1.5 font-semibold text-slate-600">
      {bar ? (
        <span className="w-3 h-3 rounded-sm" style={{ background: color, opacity: 0.6 }} />
      ) : (
        <span className={`w-6 h-0.5 ${dashed ? 'border-t-2 border-dashed' : ''}`} style={{ background: dashed ? 'transparent' : color, borderColor: color }} />
      )}
      {label}
    </div>
  )
}
