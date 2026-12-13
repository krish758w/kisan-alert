import React, { useState } from 'react'
import { ArrowRight, Umbrella, Sun, Flame } from 'lucide-react'
import WeatherIcon from './WeatherIcon'

export default function TomorrowCard({ tomorrow }) {
  const [showHourly, setShowHourly] = useState(false)

  if (!tomorrow) return null

  const isRainy = tomorrow.rain >= 50 || tomorrow.precipSum >= 5
  const isHot = tomorrow.hi >= 35

  const alertTitle = isRainy ? 'Rain Alert' : isHot ? 'Heat Advisory' : 'Field Outlook'
  const alertBody = isRainy
    ? `Expect ${tomorrow.precipSum} mm rain (${tomorrow.rain}% chance). Cover seedlings and delay pesticide spray.`
    : isHot
      ? `High temperature near ${tomorrow.hi}°C forecast. Irrigate early morning and mulch sensitive beds.`
      : `${tomorrow.cond} with ${tomorrow.rain}% rain probability and ${tomorrow.wind} km/h winds. Good day for field work.`

  const AlertIcon = isRainy ? Umbrella : isHot ? Flame : Sun

  return (
    <div className="glass rounded-3xl p-6 h-full flex flex-col relative overflow-hidden">
      <div className="absolute -top-16 -right-10 w-56 h-56 rounded-full bg-gradient-to-br from-sky-200 to-brand-200 blur-3xl opacity-70" />
      <div className="relative flex flex-col h-full">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-brand-600">Tomorrow</div>
            <div className="text-sm text-slate-500 mt-0.5">{tomorrow.shortDay} · {tomorrow.full}</div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 grid place-items-center shadow-lg">
            <WeatherIcon iconKey={tomorrow.iconKey} className="w-6 h-6 text-white" />
          </div>
        </div>

        <div className="mt-4 flex items-end gap-2">
          <div className="text-5xl font-black text-slate-900 leading-none">{tomorrow.hi}°</div>
          <div className="text-sm text-slate-500 pb-1.5">/ {tomorrow.lo}°</div>
        </div>
        <div className="text-sm text-slate-600 mt-1">{tomorrow.cond} · Sunrise {tomorrow.sunrise}</div>

        <div className="mt-5 rounded-2xl p-4 bg-gradient-to-br from-sky-50 to-brand-50 border border-sky-100 flex items-start gap-3">
          <AlertIcon className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
          <div>
            <div className="text-xs font-bold text-sky-700 uppercase tracking-widest">{alertTitle}</div>
            <p className="text-sm text-slate-700 mt-0.5">{alertBody}</p>
          </div>
        </div>

        {showHourly && tomorrow.hourly?.length > 0 && (
          <div className="mt-4 grid grid-cols-4 gap-1.5 bg-white/60 border border-white/70 rounded-2xl p-2.5">
            {tomorrow.hourly.slice(0, 8).map((slot, idx) => (
              <div key={idx} className="flex flex-col items-center text-center py-1">
                <span className="text-[10px] font-semibold text-slate-500">{slot.h}</span>
                <span className="text-xs font-bold text-slate-900">{slot.t}°</span>
                <span className="text-[10px] text-sky-600">{slot.r}%</span>
              </div>
            ))}
          </div>
        )}

        <div className="mt-auto pt-5 grid grid-cols-3 gap-2 text-center">
          <MiniPill label="Humidity" value={`${tomorrow.humidity}%`} />
          <MiniPill label="Wind" value={`${tomorrow.wind} km/h`} />
          <MiniPill label="Rain" value={`${tomorrow.rain}%`} />
        </div>

        <button
          type="button"
          onClick={() => setShowHourly((v) => !v)}
          className="mt-4 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition"
        >
          {showHourly ? 'Hide hourly plan' : 'View hourly plan'} <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

function MiniPill({ label, value }) {
  return (
    <div className="rounded-xl bg-white/60 border border-white/70 py-2">
      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{label}</div>
      <div className="text-sm font-bold text-slate-900">{value}</div>
    </div>
  )
}
