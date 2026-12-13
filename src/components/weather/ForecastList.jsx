import React from 'react'
import { Calendar } from 'lucide-react'
import WeatherIcon from './WeatherIcon'

export default function ForecastList({ daily }) {
  const days = daily || []
  if (days.length === 0) return null

  const weekMin = Math.min(...days.map((d) => d.lo))
  const weekMax = Math.max(...days.map((d) => d.hi))
  const span = Math.max(weekMax - weekMin, 1)

  return (
    <div className="glass rounded-3xl p-6 h-full">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 grid place-items-center shadow-md">
          <Calendar className="w-5 h-5 text-white" />
        </div>
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-brand-600">Detailed Forecast</div>
          <h3 className="font-bold text-slate-900">Next 7 Days</h3>
        </div>
      </div>

      <ul className="mt-5 space-y-2">
        {days.map((d, i) => {
          const leftPct = Math.max(0, ((d.lo - weekMin) / span) * 100)
          const widthPct = Math.max(8, Math.min(100 - leftPct, ((d.hi - d.lo) / span) * 100))

          return (
            <li
              key={d.date || i}
              className="grid grid-cols-12 items-center gap-2 p-3 rounded-2xl hover:bg-white/60 border border-transparent hover:border-white/70 transition group"
            >
              <div className="col-span-3">
                <div className="font-bold text-slate-900">{d.day}</div>
                <div className="text-xs text-slate-500">{d.full}</div>
              </div>

              <div className="col-span-4 flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-100 to-emerald-100 grid place-items-center group-hover:scale-110 transition-transform">
                  <WeatherIcon iconKey={d.iconKey} className="w-4 h-4 text-brand-700" />
                </div>
                <span className="text-sm text-slate-700 font-medium truncate">{d.cond}</span>
              </div>

              <div className="col-span-2 text-xs text-sky-600 font-bold text-center">💧 {d.rain}%</div>

              <div className="col-span-3 text-right">
                <span className="text-sm font-black text-slate-900">{d.hi}°</span>
                <span className="text-xs text-slate-400 ml-1">/ {d.lo}°</span>
              </div>

              {/* Temperature range bar */}
              <div className="col-span-12 h-1.5 rounded-full bg-slate-200/60 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-400 via-brand-500 to-orange-400"
                  style={{ marginLeft: `${leftPct}%`, width: `${widthPct}%` }}
                />
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
