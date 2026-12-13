import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useAuth } from './AuthContext'
import {
  TEMPORARY_DEFAULT_LOCATION,
  fetchWeatherForecast,
  reverseGeocode,
  searchLocations,
} from '../services/weatherService'

const STORAGE_KEY = 'kisan_alert_weather_location'
const PROFILE_SIG_KEY = 'kisan_alert_weather_profile_sig'
const CACHE_TTL_MS = 10 * 60 * 1000

const WeatherContext = createContext(null)

function readSavedProfileSig() {
  try {
    return localStorage.getItem(PROFILE_SIG_KEY) || ''
  } catch {
    return ''
  }
}

function saveProfileSig(sig) {
  try {
    localStorage.setItem(PROFILE_SIG_KEY, sig)
  } catch {
    // Ignore storage errors
  }
}

function pickBestGeoMatch(results, state) {
  if (!Array.isArray(results) || results.length === 0) return null
  if (state) {
    const stateLower = state.toLowerCase()
    const exactState = results.find(
      (r) => r.admin1 && r.admin1.toLowerCase().includes(stateLower)
    )
    if (exactState) return exactState
  }
  const indiaMatch = results.find((r) => r.countryCode === 'IN')
  return indiaMatch || results[0]
}

function readSavedLocation() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (
      parsed &&
      typeof parsed.latitude === 'number' &&
      typeof parsed.longitude === 'number' &&
      parsed.name
    ) {
      return parsed
    }
    return null
  } catch {
    return null
  }
}

function saveLocationToStorage(loc) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(loc))
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function coordKey(lat, lon) {
  return `${Number(lat).toFixed(3)},${Number(lon).toFixed(3)}`
}

export function WeatherProvider({ children }) {
  const { userData } = useAuth()
  const [location, setLocation] = useState(() => readSavedLocation())
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [locationError, setLocationError] = useState(null)
  const [locating, setLocating] = useState(false)
  const [permissionPromptOpen, setPermissionPromptOpen] = useState(false)
  const [manualFallbackOpen, setManualFallbackOpen] = useState(false)
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine !== false : true
  )

  const cacheRef = useRef(new Map())
  const inFlightRef = useRef(null)
  const abortRef = useRef(null)

  // Resolve and sync location from Firebase farmer profile, saved preference, or temporary default
  useEffect(() => {
    let cancelled = false

    async function resolveInitialLocation() {
      const saved = readSavedLocation()
      const details = userData?.farmerDetails
      const userLocText = userData?.location || userData?.city
      const profileSig = details
        ? [details.village, details.district, details.state].filter(Boolean).join('|')
        : typeof userLocText === 'string'
          ? userLocText.trim()
          : ''

      const lastSyncedSig = readSavedProfileSig()
      const shouldSyncFromProfile =
        Boolean(profileSig) && (profileSig !== lastSyncedSig || !saved || saved.isDefault)

      if (shouldSyncFromProfile) {
        const candidates = []
        if (typeof userLocText === 'string' && userLocText.trim()) {
          candidates.push({ query: userLocText.trim(), state: details?.state })
        }
        if (details) {
          if (details.village) {
            candidates.push({ query: details.village, state: details.state })
          }
          if (details.district && details.state) {
            candidates.push({ query: `${details.district}, ${details.state}`, state: details.state })
          }
          if (details.district) {
            candidates.push({ query: details.district, state: details.state })
          }
          if (details.state) {
            candidates.push({ query: details.state, state: details.state })
          }
        }

        for (const candidate of candidates) {
          try {
            const results = await searchLocations(candidate.query, { count: 5 })
            const best = pickBestGeoMatch(results, candidate.state)
            if (!cancelled && best) {
              const profileLoc = {
                ...best,
                source: 'profile',
                isDefault: false,
              }
              setLocation(profileLoc)
              saveLocationToStorage(profileLoc)
              saveProfileSig(profileSig)
              return
            }
          } catch {
            // Fall through to next candidate
          }
        }
      }

      if (saved) {
        if (!cancelled) setLocation(saved)
        return
      }

      if (!cancelled) {
        setLocation((prev) => prev || TEMPORARY_DEFAULT_LOCATION)
      }
    }

    resolveInitialLocation()
    return () => {
      cancelled = true
    }
  }, [userData])

  const loadWeatherFor = useCallback(async (targetLoc, { force = false } = {}) => {
    if (!targetLoc) return
    const key = coordKey(targetLoc.latitude, targetLoc.longitude)

    if (!force) {
      const cached = cacheRef.current.get(key)
      if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
        setWeather(cached.data)
        setError(null)
        return
      }
      if (inFlightRef.current === key) return
    }

    if (abortRef.current) {
      abortRef.current.abort()
    }
    const controller = new AbortController()
    abortRef.current = controller
    inFlightRef.current = key

    setLoading(true)
    setError(null)

    try {
      const data = await fetchWeatherForecast({
        latitude: targetLoc.latitude,
        longitude: targetLoc.longitude,
        signal: controller.signal,
      })
      cacheRef.current.set(key, { data, fetchedAt: Date.now() })
      setWeather(data)
      setError(null)
    } catch (err) {
      if (err.name === 'AbortError') return
      setWeather(null)
      setError({
        type: err.type || 'api',
        message: err.message || 'Failed to fetch live weather data.',
      })
    } finally {
      if (inFlightRef.current === key) {
        inFlightRef.current = null
      }
      setLoading(false)
    }
  }, [])

  // Fetch automatically when location changes and Weather/Dashboard is active
  const [activeConsumer, setActiveConsumer] = useState(false)

  const registerConsumer = useCallback(() => {
    setActiveConsumer(true)
  }, [])

  useEffect(() => {
    if (!activeConsumer || !location) return
    loadWeatherFor(location, { force: false })
  }, [activeConsumer, location, loadWeatherFor])

  // Track browser online/offline events
  useEffect(() => {
    const handleOffline = () => {
      setIsOnline(false)
    }
    const handleOnline = () => {
      setIsOnline(true)
      if (activeConsumer && location && error?.type === 'offline') {
        loadWeatherFor(location, { force: true })
      }
    }
    window.addEventListener('offline', handleOffline)
    window.addEventListener('online', handleOnline)
    return () => {
      window.removeEventListener('offline', handleOffline)
      window.removeEventListener('online', handleOnline)
    }
  }, [activeConsumer, location, error, loadWeatherFor])

  const refreshWeather = useCallback(() => {
    if (!location) return
    loadWeatherFor(location, { force: true })
  }, [location, loadWeatherFor])

  const selectLocation = useCallback((newLoc) => {
    const normalized = {
      ...newLoc,
      source: newLoc.source || 'manual',
      isDefault: false,
    }
    setLocationError(null)
    setPermissionPromptOpen(false)
    setManualFallbackOpen(false)
    setLocation(normalized)
    saveLocationToStorage(normalized)
  }, [])

  const openPermissionPrompt = useCallback(() => {
    setLocationError(null)
    setPermissionPromptOpen(true)
  }, [])

  const cancelPermissionPrompt = useCallback(() => {
    setPermissionPromptOpen(false)
  }, [])

  const confirmGeolocation = useCallback(() => {
    setPermissionPromptOpen(false)
    setLocationError(null)

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser. Please search for your city manually.')
      setManualFallbackOpen(true)
      return
    }

    if (navigator.onLine === false) {
      setLocationError('No internet connection. Connect to the internet or try again later.')
      return
    }

    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords
          const resolved = await reverseGeocode(latitude, longitude)
          const gpsLocation = { ...resolved, source: 'gps', isDefault: false }
          setLocation(gpsLocation)
          saveLocationToStorage(gpsLocation)
          setLocationError(null)
          setManualFallbackOpen(false)
        } catch {
          setLocationError('Could not resolve your GPS coordinates. Please search your city manually.')
          setManualFallbackOpen(true)
        } finally {
          setLocating(false)
        }
      },
      (geoErr) => {
        setLocating(false)
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setLocationError(
            'Location permission denied. Please search and select your city or village manually below.'
          )
        } else if (geoErr.code === geoErr.TIMEOUT) {
          setLocationError('Location request timed out. Please select your city manually.')
        } else {
          setLocationError('Unable to detect your location. Please select your city manually.')
        }
        setManualFallbackOpen(true)
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    )
  }, [])

  const value = {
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
    registerConsumer,
    refreshWeather,
    selectLocation,
    openPermissionPrompt,
    cancelPermissionPrompt,
    confirmGeolocation,
    clearLocationError: () => setLocationError(null),
  }

  return <WeatherContext.Provider value={value}>{children}</WeatherContext.Provider>
}

export function useWeatherContext() {
  const ctx = useContext(WeatherContext)
  if (!ctx) {
    throw new Error('useWeather must be used inside a WeatherProvider')
  }
  return ctx
}
