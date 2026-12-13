import React, { useState } from 'react'
import { Droplets, Wind, CloudRain, RefreshCw, WifiOff, AlertTriangle, MapPin } from 'lucide-react'
import useWeather from '../../hooks/useWeather'
import { useLanguage } from '../../context/LanguageContext'
import { formatLocationName } from '../../services/weatherService'
import WeatherIcon from '../weather/WeatherIcon'
import LocationSelector from '../weather/LocationSelector'

export default function WeatherCard() {
  const {
    location,
    weather,
    loading,
    error,
    locationError,
    locating,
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

  const { t } = useLanguage()
  const [showLocationTools, setShowLocationTools] = useState(false)

  const locationName = formatLocationName(location)
  const current = weather?.current
  const forecast = weather?.daily?.slice(0, 5) || []
  const updatedTime = weather?.fetchedAt
    ? new Date(weather.fetchedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    : null

  return (
    <div className="relative glass rounded-3xl p-6 overflow-hidden h-full flex flex-col">
      <div className="absolute -top-16 -right-10 w-56 h-56 rounded-full bg-gradient-to-br from-yellow-200 to-brand-200 blur-3xl opacity-70" />
      <div className="relative flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <div className="text-xs font-semibold uppercase tracking-widest text-brand-600">{t('dash.weatherLabel')}</div>
              {updatedTime && !error && (
                <span className="text-[10px] text-slate-400 font-medium">· {updatedTime}</span>
              )}
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-brand-600 shrink-0" />
              <span className="text-sm text-slate-600 font-medium truncate">{locationName}</span>
              <button
                type="button"
                onClick={() => setShowLocationTools((v) => !v)}
                className="text-[11px] font-semibold text-brand-700 hover:underline shrink-0"
              >
                {showLocationTools ? t('dash.hide') : t('dash.change')}
              </button>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-yellow-400 to-orange-400 grid place-items-center shadow-lg shrink-0">
            <WeatherIcon iconKey={current?.iconKey || 'cloud-sun'} className="w-6 h-6 text-white" />
          </div>
        </div>

        {(showLocationTools || permissionPromptOpen || locationError) && (
          <div className="mt-3">
            <LocationSelector
              compact
              location={location}
              locating={locating}
              locationError={locationError}
              permissionPromptOpen={permissionPromptOpen}
              manualFallbackOpen={manualFallbackOpen}
              setManualFallbackOpen={setManualFallbackOpen}
              onSelectLocation={(loc) => {
                selectLocation(loc)
                setShowLocationTools(false)
              }}
              onOpenPermissionPrompt={openPermissionPrompt}
              onCancelPermissionPrompt={cancelPermissionPrompt}
              onConfirmGeolocation={confirmGeolocation}
              onClearLocationError={clearLocationError}
            />
          </div>
        )}

        {/* Loading state */}
        {loading && !weather && (
          <div className="mt-6 space-y-4 animate-pulse">
            <div className="h-12 w-32 rounded-xl bg-white/70" />
            <div className="grid grid-cols-3 gap-2">
              <div className="h-14 rounded-xl bg-white/60" />
              <div className="h-14 rounded-xl bg-white/60" />
              <div className="h-14 rounded-xl bg-white/60" />
            </div>
            <div className="h-14 rounded-xl bg-white/50" />
          </div>
        )}

        {/* Error state (never display fake data) */}
        {!loading && error && (
          <div className="mt-5 flex-1 flex flex-col items-center justify-center text-center py-4">
            <div className="w-11 h-11 rounded-2xl bg-red-50 border border-red-100 grid place-items-center text-red-600">
              {error.type === 'offline' ? (
                <WifiOff className="w-5 h-5" />
              ) : (
                <AlertTriangle className="w-5 h-5" />
              )}
            </div>
            <div className="mt-3 text-sm font-bold text-slate-900">
              {error.type === 'offline' ? 'No Internet Connection' : 'Weather Unavailable'}
            </div>
            <p className="mt-1 text-xs text-slate-600 max-w-xs">{error.message}</p>
            <button
              type="button"
              onClick={refreshWeather}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Retry
            </button>
          </div>
        )}

        {/* Live data */}
        {!error && current && (
          <>
            <div className="mt-6 flex items-end gap-2">
              <div className="text-5xl font-black text-slate-900 leading-none">{current.temperature}°</div>
              <div className="text-sm text-slate-500 pb-1.5">{current.condition}</div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2">
              <MiniStat icon={<Droplets className="w-4 h-4" />} label={t('dash.humidity')} value={`${current.humidity}%`} />
              <MiniStat icon={<Wind className="w-4 h-4" />} label={t('dash.wind')} value={`${current.windSpeed} km/h`} />
              <MiniStat icon={<CloudRain className="w-4 h-4" />} label={t('dash.rain')} value={`${current.rainProbability}%`} />
            </div>

            <div className="mt-auto pt-4 border-t border-white/60">
              <div className="flex justify-between">
                {forecast.map((d) => (
                  <div key={d.date} className="flex flex-col items-center gap-1">
                    <span className="text-[10px] font-semibold text-slate-500">{d.shortDay}</span>
                    <WeatherIcon iconKey={d.iconKey} className="w-5 h-5 text-brand-600" />
                    <span className="text-xs font-bold text-slate-800">{d.hi}°</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px]">
                <button
                  type="button"
                  onClick={refreshWeather}
                  disabled={loading}
                  className="inline-flex items-center gap-1 text-slate-500 hover:text-brand-700 font-medium disabled:opacity-50"
                >
                  <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} /> {t('dash.refresh')}
                </button>
                <a href="#/weather" className="font-semibold text-brand-700 hover:underline">
                  {t('dash.fullForecast')}
                </a>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function MiniStat({ icon, label, value }) {
  return (
    <div className="rounded-xl bg-white/60 border border-white/70 p-2.5">
      <div className="flex items-center gap-1.5 text-brand-600">
        {icon}
        <span className="text-[10px] font-semibold uppercase text-slate-500">{label}</span>
      </div>
      <div className="mt-1 text-sm font-bold text-slate-900">{value}</div>
    </div>
  )
}
