import React from 'react'
import { AlertTriangle, Flame, Droplets, CloudLightning, Wind, Sun } from 'lucide-react'

const ALERT_STYLES = {
  rain: { icon: CloudLightning, tone: 'from-sky-500 to-blue-700' },
  heat: { icon: Flame, tone: 'from-orange-500 to-red-600' },
  dry: { icon: Droplets, tone: 'from-amber-500 to-orange-600' },
  wind: { icon: Wind, tone: 'from-emerald-500 to-brand-700' },
  clear: { icon: Sun, tone: 'from-brand-500 to-emerald-600' },
}

export default function WeatherAlerts({ alerts }) {
  const items = alerts || []
  if (items.length === 0) return null

  return (
    <div className="glass rounded-3xl p-6 h-full">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 grid place-items-center shadow-md">
          <AlertTriangle className="w-5 h-5 text-white" />
        </div>
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-brand-600">Weather Alerts</div>
          <h3 className="font-bold text-slate-900">Active Warnings</h3>
        </div>
      </div>

      <ul className="mt-5 space-y-3">
        {items.map((a, i) => {
          const style = ALERT_STYLES[a.type] || ALERT_STYLES.clear
          const Icon = style.icon
          return (
            <li
              key={`${a.title}-${i}`}
              className="relative overflow-hidden rounded-2xl p-4 bg-white/60 border border-white/70 hover:-translate-y-0.5 hover:shadow-lg transition-all"
            >
              <div className={`absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b ${style.tone}`} />
              <div className="flex items-start gap-3 pl-2">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${style.tone} grid place-items-center shadow shrink-0`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-bold text-slate-900 text-sm truncate">{a.title}</h4>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 font-bold whitespace-nowrap">{a.when}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{a.desc}</p>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
