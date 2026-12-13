import React, { useEffect, useState } from 'react'
import { MapPin, Navigation, Search, X, AlertCircle, Loader2, Check } from 'lucide-react'
import {
  QUICK_LOCATIONS,
  formatLocationName,
  searchLocations,
} from '../../services/weatherService'

export default function LocationSelector({
  location,
  locating,
  locationError,
  permissionPromptOpen,
  manualFallbackOpen,
  setManualFallbackOpen,
  onSelectLocation,
  onOpenPermissionPrompt,
  onCancelPermissionPrompt,
  onConfirmGeolocation,
  onClearLocationError,
  compact = false,
}) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState(null)

  useEffect(() => {
    if (manualFallbackOpen) {
      setSearchOpen(true)
    }
  }, [manualFallbackOpen])

  useEffect(() => {
    const trimmed = query.trim()
    if (trimmed.length < 2) {
      setResults([])
      setSearchError(null)
      setSearching(false)
      return
    }

    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setSearching(true)
      setSearchError(null)
      try {
        const found = await searchLocations(trimmed, { count: 6, signal: controller.signal })
        setResults(found)
        if (found.length === 0) {
          setSearchError(`No locations found for "${trimmed}".`)
        }
      } catch (err) {
        if (err.name === 'AbortError') return
        setResults([])
        setSearchError(err.message || 'Location search failed.')
      } finally {
        setSearching(false)
      }
    }, 350)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  const handlePick = (loc) => {
    onSelectLocation(loc)
    setQuery('')
    setResults([])
    setSearchError(null)
    setSearchOpen(false)
  }

  return (
    <div className={compact ? 'space-y-2' : 'space-y-3'}>
      {/* Action buttons */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onOpenPermissionPrompt}
          disabled={locating}
          className={`inline-flex items-center gap-1.5 rounded-xl font-semibold transition ${
            compact
              ? 'px-2.5 py-1.5 text-xs bg-white/70 border border-white/80 text-brand-700 hover:bg-white'
              : 'px-3.5 py-2 text-xs glass text-brand-700 hover:bg-white'
          } disabled:opacity-60`}
        >
          {locating ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Navigation className="w-3.5 h-3.5" />
          )}
          {locating ? 'Detecting GPS...' : 'Use My Location'}
        </button>

        <button
          type="button"
          onClick={() => {
            const next = !searchOpen
            setSearchOpen(next)
            setManualFallbackOpen(next)
          }}
          className={`inline-flex items-center gap-1.5 rounded-xl font-semibold transition ${
            compact
              ? 'px-2.5 py-1.5 text-xs bg-white/70 border border-white/80 text-slate-700 hover:bg-white'
              : 'px-3.5 py-2 text-xs glass text-slate-700 hover:bg-white'
          }`}
        >
          <Search className="w-3.5 h-3.5" />
          {searchOpen ? 'Close Search' : 'Change City'}
        </button>

        {location?.isDefault && !compact && (
          <span className="inline-flex items-center gap-1 text-xs text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full font-medium">
            Temporary default · Select your farm location
          </span>
        )}
      </div>

      {/* Explicit permission prompt before accessing browser geolocation */}
      {permissionPromptOpen && (
        <div className="glass rounded-2xl p-4 border border-brand-200 bg-white/85 shadow-lg">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-brand-100 text-brand-700 grid place-items-center shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">Allow Location Access?</div>
                <p className="text-xs text-slate-600 mt-0.5">
                  Kisan Alert will request your browser&apos;s location to fetch live Open-Meteo forecasts for your area.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onCancelPermissionPrompt}
              aria-label="Dismiss permission prompt"
              className="text-slate-400 hover:text-slate-600 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onConfirmGeolocation}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 transition"
            >
              <Check className="w-3.5 h-3.5" /> Allow GPS Location
            </button>
            <button
              type="button"
              onClick={() => {
                onCancelPermissionPrompt()
                setSearchOpen(true)
                setManualFallbackOpen(true)
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition"
            >
              Enter City Manually
            </button>
          </div>
        </div>
      )}

      {/* Location permission or geocoding error */}
      {locationError && (
        <div className="rounded-2xl p-3 bg-amber-50/90 border border-amber-200 text-amber-900 text-xs flex items-start justify-between gap-2">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>{locationError}</span>
          </div>
          {onClearLocationError && (
            <button
              type="button"
              onClick={onClearLocationError}
              aria-label="Dismiss location error"
              className="text-amber-700 hover:text-amber-900"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Manual city search fallback / selector */}
      {searchOpen && (
        <div className="glass rounded-2xl p-4 bg-white/85 border border-white/80 shadow-lg space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search city, town, or village (e.g. Pune, Indore, Jaipur)..."
              className="w-full pl-9 pr-9 py-2 rounded-xl bg-white border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  setResults([])
                  setSearchError(null)
                }}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {searching && (
            <div className="flex items-center gap-2 text-xs text-slate-500 px-1">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-600" /> Searching locations...
            </div>
          )}

          {searchError && !searching && (
            <div className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
              {searchError}
            </div>
          )}

          {results.length > 0 && (
            <ul className="divide-y divide-slate-100 rounded-xl border border-slate-100 bg-white overflow-hidden">
              {results.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handlePick(item)}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-brand-50 transition flex items-center justify-between gap-2"
                  >
                    <span className="font-semibold text-slate-800">
                      {item.name}
                      {item.admin1 ? `, ${item.admin1}` : ''}
                    </span>
                    <span className="text-slate-500 shrink-0">{item.country}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Quick Select
            </div>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_LOCATIONS.map((city) => {
                const active = location && formatLocationName(location) === formatLocationName(city)
                return (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => handlePick(city)}
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold transition ${
                      active
                        ? 'bg-brand-600 text-white'
                        : 'bg-white border border-slate-200 text-slate-700 hover:border-brand-300 hover:text-brand-700'
                    }`}
                  >
                    {city.name}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
