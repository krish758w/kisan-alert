import React from 'react'
import Sidebar from '../components/dashboard/Sidebar'
import Topbar from '../components/dashboard/Topbar'
import TodayWeather from '../components/weather/TodayWeather'
import TomorrowCard from '../components/weather/TomorrowCard'
import ForecastChart from '../components/weather/ForecastChart'
import ForecastList from '../components/weather/ForecastList'
import WeatherAlerts from '../components/weather/WeatherAlerts'
import FarmAdvice from '../components/weather/FarmAdvice'
import StatMini from '../components/weather/StatMini'
import LocationSelector from '../components/weather/LocationSelector'
import {
  Droplets,
  Wind,
  Thermometer,
  CloudRain,
  Sun,
  Gauge,
  RefreshCw,
  WifiOff,
  AlertTriangle,
} from 'lucide-react'
import useReveal from '../hooks/useReveal'
import useWeather from '../hooks/useWeather'
import { useLanguage } from '../context/LanguageContext'
import { formatLocationName } from '../services/weatherService'

function formatLastUpdated(timestamp) {
  if (!timestamp) return 'Not updated yet'
  const date = new Date(timestamp)
  const timeStr = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  const diffMin = Math.floor((Date.now() - timestamp) / 60000)
  if (diffMin < 1) return `Just now · ${timeStr}`
  if (diffMin < 60) return `${diffMin}m ago · ${timeStr}`
  return `Updated · ${timeStr}`
}

export default function Weather() {
  useReveal()
  const { t } = useLanguage()
  const {
    location,
    weather,
    loading,
    error,
    locationError,
    locating,
    isOnline,
    permissionPromptOpen,
    manualFallbackOpen,
    setManualFallbackOpen,
    refreshWeather,
    selectLocation,
    openPermissionPrompt,
    cancelPermissionPrompt,
    confirmGeolocation,
    clearLocationError,
  } = useWeather()

  const locationName = formatLocationName(location)
  const current = weather?.current
  const today = weather?.daily?.[0]
  const tomorrow = weather?.daily?.[1]

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-brand-50 via-white to-emerald-50 overflow-x-hidden">
      <div className="pointer-events-none fixed -top-40 -left-40 w-[28rem] h-[28rem] rounded-full bg-brand-300/40 blur-3xl animate-blob" />
      <div className="pointer-events-none fixed top-1/2 -right-40 w-[28rem] h-[28rem] rounded-full bg-emerald-200/50 blur-3xl animate-blob" />
      <div className="pointer-events-none fixed bottom-0 left-1/2 w-[28rem] h-[28rem] rounded-full bg-lime-200/40 blur-3xl animate-blob" />

      <div className="relative flex">
        <Sidebar />
        <div className="flex-1 min-w-0 lg:ml-72">
          <Topbar />
          <main className="p-4 md:p-8 space-y-6">
            {/* Header */}
            <div className="reveal flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-brand-700 text-xs font-semibold">
                  🌦️ {t('weather.badge')} · {locationName}
                </span>
                <h1 className="mt-3 text-2xl md:text-4xl font-black text-slate-900">
                  {t('weather.title1')} <span className="bg-gradient-to-r from-brand-600 to-emerald-500 bg-clip-text text-transparent">{t('weather.title2')}</span>
                </h1>
                <p className="text-slate-600 mt-2">{t('weather.subtitle')}</p>
              </div>
              <div className="glass rounded-2xl px-4 py-3 text-sm flex items-center gap-3">
                <div>
                  <div className="text-slate-500 text-xs">{t('weather.lastUpdated')}</div>
                  <div className="font-bold text-slate-900">
                    {loading && !weather ? 'Fetching live data...' : error ? 'Unavailable' : formatLastUpdated(weather?.fetchedAt)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={refreshWeather}
                  disabled={loading}
                  title="Refresh weather"
                  aria-label="Refresh weather"
                  className="w-9 h-9 rounded-xl bg-white/70 border border-white/80 grid place-items-center text-brand-700 hover:bg-white transition disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {/* Location Controls */}
            <LocationSelector
              location={location}
              locating={locating}
              locationError={locationError}
              permissionPromptOpen={permissionPromptOpen}
              manualFallbackOpen={manualFallbackOpen}
              setManualFallbackOpen={setManualFallbackOpen}
              onSelectLocation={selectLocation}
              onOpenPermissionPrompt={openPermissionPrompt}
              onCancelPermissionPrompt={cancelPermissionPrompt}
              onConfirmGeolocation={confirmGeolocation}
              onClearLocationError={clearLocationError}
            />

            {/* Offline banner when online status drops */}
            {!isOnline && !error && (
              <div className="glass rounded-2xl p-4 border border-amber-200 bg-amber-50/80 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-sm text-amber-900 font-medium">
                  <WifiOff className="w-4 h-4 text-amber-600 shrink-0" />
                  You appear to be offline. Live weather updates require an internet connection.
                </div>
                <button
                  type="button"
                  onClick={refreshWeather}
                  className="px-3 py-1.5 rounded-xl bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 transition"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Loading State (no fake data) */}
            {loading && !weather && (
              <div className="space-y-6 animate-pulse">
                <div className="grid gap-6 lg:grid-cols-3">
                  <div className="lg:col-span-2 h-80 rounded-3xl bg-brand-200/50 glass" />
                  <div className="h-80 rounded-3xl glass" />
                </div>
                <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div key={idx} className="h-28 rounded-2xl glass" />
                  ))}
                </div>
                <div className="h-64 rounded-3xl glass" />
              </div>
            )}

            {/* Error State (never display fake data when API fails) */}
            {!loading && error && (
              <div className="glass rounded-3xl p-8 text-center max-w-2xl mx-auto">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-red-50 border border-red-100 grid place-items-center text-red-600">
                  {error.type === 'offline' ? (
                    <WifiOff className="w-7 h-7" />
                  ) : (
                    <AlertTriangle className="w-7 h-7" />
                  )}
                </div>
                <h2 className="mt-4 text-xl font-bold text-slate-900">
                  {error.type === 'offline' ? 'No Internet Connection' : 'Unable to Load Weather Data'}
                </h2>
                <p className="mt-2 text-sm text-slate-600">{error.message}</p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={refreshWeather}
                    className="btn-primary py-2.5 px-5 text-sm"
                  >
                    <RefreshCw className="w-4 h-4" /> Retry
                  </button>
                  <button
                    type="button"
                    onClick={() => setManualFallbackOpen(true)}
                    className="btn-ghost py-2.5 px-5 text-sm"
                  >
                    Select Another Location
                  </button>
                </div>
              </div>
            )}

            {/* Live Weather Content */}
            {!error && weather && current && (
              <>
                {/* Row 1: Today (big) + Tomorrow */}
                <div className="grid gap-6 lg:grid-cols-3 animate-fade-up">
                  <div className="lg:col-span-2">
                    <TodayWeather
                      current={current}
                      hourly={weather.hourly}
                      today={today}
                      locationName={locationName}
                    />
                  </div>
                  <div>
                    <TomorrowCard tomorrow={tomorrow} />
                  </div>
                </div>

                {/* Row 2: Mini stat strip */}
                <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-6 animate-fade-up">
                  <StatMini
                    icon={Thermometer}
                    label="Temperature"
                    value={`${current.temperature}°C`}
                    tone="from-orange-400 to-red-500"
                    trend={current.trends.temperature}
                  />
                  <StatMini
                    icon={Droplets}
                    label="Humidity"
                    value={`${current.humidity}%`}
                    tone="from-sky-400 to-blue-600"
                    trend={current.trends.humidity}
                  />
                  <StatMini
                    icon={CloudRain}
                    label="Rain Chance"
                    value={`${current.rainProbability}%`}
                    tone="from-cyan-400 to-blue-500"
                    trend={current.trends.rain}
                  />
                  <StatMini
                    icon={Wind}
                    label="Wind Speed"
                    value={`${current.windSpeed} km/h`}
                    tone="from-emerald-400 to-brand-600"
                    trend={current.trends.wind}
                  />
                  <StatMini
                    icon={Sun}
                    label="UV Index"
                    value={current.uvIndex != null ? `${current.uvIndex}` : '--'}
                    tone="from-yellow-400 to-orange-500"
                    trend={current.trends.uv}
                  />
                  <StatMini
                    icon={Gauge}
                    label="Pressure"
                    value={current.pressure != null ? `${current.pressure} hPa` : '--'}
                    tone="from-fuchsia-400 to-purple-600"
                    trend={current.trends.pressure}
                  />
                </div>

                {/* Row 3: 7-day chart */}
                <div className="animate-fade-up">
                  <ForecastChart daily={weather.daily} />
                </div>

                {/* Row 4: Detailed list + Alerts */}
                <div className="grid gap-6 lg:grid-cols-3 animate-fade-up">
                  <div className="lg:col-span-2">
                    <ForecastList daily={weather.daily} />
                  </div>
                  <div>
                    <WeatherAlerts alerts={weather.alerts} />
                  </div>
                </div>

                {/* Row 5: Advice */}
                <div className="animate-fade-up">
                  <FarmAdvice advice={weather.farmAdvice} />
                </div>
              </>
            )}

            <footer className="pt-6 pb-2 text-center text-sm text-slate-500">
              Data source · Open-Meteo Live Weather API · Kisan Alert AI
            </footer>
          </main>
        </div>
      </div>
    </div>
  )
}
