import React, { useEffect } from 'react'
import Sidebar from '../components/dashboard/Sidebar'
import Topbar from '../components/dashboard/Topbar'
import useReveal from '../hooks/useReveal'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import useWeather from '../hooks/useWeather'
import { formatLocationName } from '../services/weatherService'
import {
  BarChart3,
  Sprout,
  CloudRain,
  Thermometer,
  Droplets,
  ShieldCheck,
  TrendingUp,
  MapPin,
  ArrowRight,
  Calendar,
} from 'lucide-react'

export default function Insights() {
  useReveal()
  const { currentUser, userData } = useAuth()
  const { lang } = useLanguage()
  const isHi = lang === 'hi'
  const { location, weather, loading } = useWeather()

  useEffect(() => {
    if (currentUser === null) {
      window.location.hash = '#/login'
    }
  }, [currentUser])

  if (!currentUser) return null

  const details = userData?.farmerDetails
  const locationName = formatLocationName(location)
  const daily = weather?.daily || []
  const current = weather?.current

  const totalRain7d = daily.reduce((sum, d) => sum + (d.precipSum || 0), 0)
  const avgHigh7d = daily.length
    ? Math.round(daily.reduce((sum, d) => sum + d.hi, 0) / daily.length)
    : null
  const avgLow7d = daily.length
    ? Math.round(daily.reduce((sum, d) => sum + d.lo, 0) / daily.length)
    : null
  const spraySafeDays = daily.filter((d) => d.rain < 30 && d.wind < 18).length

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-brand-50 via-white to-emerald-50 overflow-x-hidden">
      <div className="pointer-events-none fixed -top-40 -left-40 w-[28rem] h-[28rem] rounded-full bg-brand-300/40 blur-3xl animate-blob" />
      <div className="pointer-events-none fixed top-1/2 -right-40 w-[28rem] h-[28rem] rounded-full bg-emerald-200/50 blur-3xl animate-blob" />

      <div className="relative flex">
        <Sidebar />
        <div className="flex-1 min-w-0 lg:ml-72">
          <Topbar />
          <main className="p-4 md:p-8 space-y-6">
            {/* Header */}
            <div className="reveal flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-brand-700 text-xs font-semibold">
                  <BarChart3 className="w-3.5 h-3.5" />
                  {isHi ? 'खेत विश्लेषण · लाइव मौसम + प्रोफ़ाइल' : 'Farm Analytics · Live Weather + Profile'}
                </span>
                <h1 className="mt-3 text-2xl md:text-4xl font-black text-slate-900">
                  {isHi ? (
                    <>
                      फसल और मौसम <span className="bg-gradient-to-r from-brand-600 to-emerald-500 bg-clip-text text-transparent">इनसाइट्स</span>
                    </>
                  ) : (
                    <>
                      Farm <span className="bg-gradient-to-r from-brand-600 to-emerald-500 bg-clip-text text-transparent">Insights</span>
                    </>
                  )}
                </h1>
                <p className="text-slate-600 mt-1">
                  {isHi
                    ? 'आपके खेत की प्रोफ़ाइल और 7-दिन के लाइव मौसम डेटा पर आधारित सारांश।'
                    : 'Actionable weekly outlook combining your saved farm profile and live Open-Meteo data.'}
                </p>
              </div>

              <div className="glass rounded-2xl px-4 py-2.5 text-xs font-semibold text-slate-700 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-brand-600" />
                <span>{locationName}</span>
              </div>
            </div>

            {/* KPI Summary Row */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 animate-fade-up">
              <MetricCard
                icon={Thermometer}
                tone="from-orange-400 to-red-500"
                label={isHi ? '7-दिन औसत तापमान' : '7-Day Avg Temp'}
                value={avgHigh7d != null ? `${avgHigh7d}° / ${avgLow7d}°` : loading ? '...' : '--'}
                sub={current ? `${isHi ? 'अभी:' : 'Now:'} ${current.temperature}°C` : isHi ? 'डेटा उपलब्ध नहीं' : 'Unavailable'}
              />
              <MetricCard
                icon={CloudRain}
                tone="from-sky-400 to-blue-600"
                label={isHi ? '7-दिन कुल बारिश' : '7-Day Total Rain'}
                value={daily.length ? `${totalRain7d.toFixed(1)} mm` : loading ? '...' : '--'}
                sub={
                  totalRain7d >= 20
                    ? isHi ? 'पर्याप्त नमी रहेगी' : 'High moisture expected'
                    : isHi ? 'सिंचाई की योजना बनाएं' : 'Plan irrigation'
                }
              />
              <MetricCard
                icon={ShieldCheck}
                tone="from-emerald-400 to-brand-600"
                label={isHi ? 'स्प्रे के लिए सुरक्षित दिन' : 'Spray-Safe Days'}
                value={daily.length ? `${spraySafeDays} / 7` : loading ? '...' : '--'}
                sub={isHi ? 'कम बारिश व शांत हवा' : 'Low rain & mild wind'}
              />
              <MetricCard
                icon={Sprout}
                tone="from-fuchsia-400 to-purple-600"
                label={isHi ? 'वर्तमान फसल और क्षेत्र' : 'Active Crop & Area'}
                value={details?.currentCrop || (isHi ? 'सेट नहीं' : 'Not set')}
                sub={details?.landArea ? `${details.landArea} ${isHi ? 'एकड़' : 'acres'} · ${details.season || ''}` : isHi ? 'Crop AI में जोड़ें' : 'Set in Crop AI'}
              />
            </div>

            {/* Two-column detailed insights */}
            <div className="grid gap-6 lg:grid-cols-3 animate-fade-up">
              {/* Weekly Rainfall & Temp Breakdown */}
              <div className="glass rounded-3xl p-6 lg:col-span-2">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 grid place-items-center text-white shadow-md">
                      <Calendar className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase tracking-widest text-brand-600">
                        {isHi ? 'साप्ताहिक संचालन योजना' : 'Weekly Operations'}
                      </div>
                      <h2 className="font-bold text-slate-900">
                        {isHi ? 'स्प्रे और सिंचाई उपयुक्तता' : '7-Day Spray & Field Suitability'}
                      </h2>
                    </div>
                  </div>
                  <a href="#/weather" className="text-xs font-bold text-brand-700 hover:underline">
                    {isHi ? 'पूरा मौसम →' : 'Full Weather →'}
                  </a>
                </div>

                {daily.length > 0 ? (
                  <div className="mt-5 space-y-2.5">
                    {daily.map((d) => {
                      const sprayOk = d.rain < 30 && d.wind < 18
                      return (
                        <div
                          key={d.date}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/70 border border-white/80 px-4 py-3 text-sm"
                        >
                          <div className="flex items-center gap-3 min-w-[120px]">
                            <span className="font-bold text-slate-900 w-14">{d.day}</span>
                            <span className="text-xs text-slate-500">{d.full}</span>
                          </div>
                          <div className="flex items-center gap-4 text-xs text-slate-600">
                            <span>{d.hi}° / {d.lo}°</span>
                            <span className="text-sky-700 font-semibold">💧 {d.rain}% ({d.precipSum} mm)</span>
                            <span>💨 {d.wind} km/h</span>
                          </div>
                          <span
                            className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                              sprayOk
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {sprayOk
                              ? isHi ? 'स्प्रे के लिए उपयुक्त' : 'Good for Spraying'
                              : isHi ? 'स्प्रे टालें' : 'Avoid Spraying'}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div className="mt-6 rounded-2xl bg-white/60 border border-white/70 p-6 text-center text-sm text-slate-500">
                    {loading
                      ? isHi ? 'लाइव मौसम डेटा लोड हो रहा है...' : 'Loading live weather insights...'
                      : isHi ? 'मौसम डेटा उपलब्ध नहीं है। Weather पेज पर जाकर रीफ्रेश करें।' : 'Weather data unavailable. Check your connection on the Weather page.'}
                  </div>
                )}
              </div>

              {/* Farm Profile & Recommendations */}
              <div className="glass rounded-3xl p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 grid place-items-center text-white shadow-md">
                      <TrendingUp className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase tracking-widest text-brand-600">
                        {isHi ? 'खेत प्रोफ़ाइल' : 'Farm Profile'}
                      </div>
                      <h2 className="font-bold text-slate-900">
                        {isHi ? 'आपकी कृषि स्थिति' : 'Your Farm Snapshot'}
                      </h2>
                    </div>
                  </div>

                  <div className="mt-5 space-y-3 text-sm">
                    <SnapshotRow
                      icon={<MapPin className="w-4 h-4 text-brand-600" />}
                      label={isHi ? 'राज्य / जिला' : 'State / District'}
                      value={details ? `${details.district}, ${details.state}` : isHi ? 'सेट नहीं' : 'Not set'}
                    />
                    <SnapshotRow
                      icon={<Sprout className="w-4 h-4 text-brand-600" />}
                      label={isHi ? 'मिट्टी' : 'Soil Type'}
                      value={details?.soil || (isHi ? 'सेट नहीं' : 'Not set')}
                    />
                    <SnapshotRow
                      icon={<Droplets className="w-4 h-4 text-brand-600" />}
                      label={isHi ? 'सिंचाई स्रोत' : 'Water Source'}
                      value={details?.water || (isHi ? 'सेट नहीं' : 'Not set')}
                    />
                  </div>
                </div>

                <div className="mt-6 space-y-2.5">
                  <a
                    href="#/crop"
                    className="w-full btn-primary justify-center py-2.5 text-sm"
                  >
                    {isHi ? 'Crop AI अपडेट करें' : 'Update in Crop AI'} <ArrowRight className="w-4 h-4" />
                  </a>
                  <a
                    href="#/disease"
                    className="w-full btn-ghost justify-center py-2.5 text-sm"
                  >
                    {isHi ? 'पत्ती रोग स्कैन करें' : 'Open Disease Scanner'}
                  </a>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}

function MetricCard({ icon: Icon, tone, label, value, sub }) {
  return (
    <div className="glass rounded-3xl p-5">
      <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${tone} grid place-items-center text-white shadow-md`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="mt-4 text-xs font-bold uppercase tracking-wider text-slate-500">{label}</div>
      <div className="mt-1 text-2xl font-black text-slate-900">{value}</div>
      <div className="mt-1 text-xs text-slate-500">{sub}</div>
    </div>
  )
}

function SnapshotRow({ icon, label, value }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-xl bg-white/70 border border-white/80 px-3.5 py-2.5">
      <span className="flex items-center gap-2 text-xs font-semibold text-slate-500">
        {icon}
        {label}
      </span>
      <span className="text-xs font-bold text-slate-900 text-right">{value}</span>
    </div>
  )
}
