const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'
const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search'
const REVERSE_GEOCODING_URL = 'https://api.bigdatacloud.net/data/reverse-geocode-client'

export const TEMPORARY_DEFAULT_LOCATION = {
  id: 'default-new-delhi',
  name: 'New Delhi',
  admin1: 'Delhi',
  country: 'India',
  latitude: 28.6139,
  longitude: 77.209,
  isDefault: true,
  source: 'default',
}

export const QUICK_LOCATIONS = [
  { id: 'ql-pune', name: 'Pune', admin1: 'Maharashtra', country: 'India', latitude: 18.5204, longitude: 73.8567 },
  { id: 'ql-indore', name: 'Indore', admin1: 'Madhya Pradesh', country: 'India', latitude: 22.7196, longitude: 75.8577 },
  { id: 'ql-jaipur', name: 'Jaipur', admin1: 'Rajasthan', country: 'India', latitude: 26.9124, longitude: 75.7873 },
  { id: 'ql-ludhiana', name: 'Ludhiana', admin1: 'Punjab', country: 'India', latitude: 30.901, longitude: 75.8573 },
  { id: 'ql-lucknow', name: 'Lucknow', admin1: 'Uttar Pradesh', country: 'India', latitude: 26.8467, longitude: 80.9462 },
  { id: 'ql-bengaluru', name: 'Bengaluru', admin1: 'Karnataka', country: 'India', latitude: 12.9716, longitude: 77.5946 },
]

export function formatLocationName(loc) {
  if (!loc) return 'Select location'
  const parts = [loc.name]
  if (loc.admin1 && loc.admin1.toLowerCase() !== loc.name?.toLowerCase()) {
    parts.push(loc.admin1)
  } else if (loc.country) {
    parts.push(loc.country)
  }
  return parts.filter(Boolean).join(', ')
}

export function getWeatherInfo(code) {
  const num = Number(code)
  if (num === 0) return { label: 'Clear Sky', iconKey: 'sun' }
  if (num === 1) return { label: 'Mainly Clear', iconKey: 'sun' }
  if (num === 2) return { label: 'Partly Cloudy', iconKey: 'cloud-sun' }
  if (num === 3) return { label: 'Overcast', iconKey: 'cloudy' }
  if (num === 45 || num === 48) return { label: 'Foggy', iconKey: 'cloud' }
  if (num >= 51 && num <= 57) return { label: 'Drizzle', iconKey: 'drizzle' }
  if (num >= 61 && num <= 67) return { label: num === 65 ? 'Heavy Rain' : 'Rain', iconKey: 'rain' }
  if (num >= 71 && num <= 77) return { label: 'Snowfall', iconKey: 'snow' }
  if (num >= 80 && num <= 82) return { label: num === 82 ? 'Heavy Showers' : 'Rain Showers', iconKey: 'rain' }
  if (num === 85 || num === 86) return { label: 'Snow Showers', iconKey: 'snow' }
  if (num >= 95 && num <= 99) return { label: 'Thunderstorm', iconKey: 'storm' }
  return { label: 'Variable', iconKey: 'cloud-sun' }
}

function createWeatherError(type, message) {
  const err = new Error(message)
  err.type = type
  return err
}

function assertOnline() {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw createWeatherError(
      'offline',
      'No internet connection. Please check your network and tap Retry.'
    )
  }
}

function formatTime12h(isoStr) {
  if (!isoStr) return '--'
  const timePart = isoStr.includes('T') ? isoStr.split('T')[1] : isoStr
  const [hStr, mStr = '00'] = timePart.split(':')
  const hour24 = parseInt(hStr, 10)
  if (Number.isNaN(hour24)) return '--'
  const suffix = hour24 >= 12 ? 'PM' : 'AM'
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12
  return `${hour12}:${mStr.slice(0, 2)} ${suffix}`
}

function formatHourShort(isoStr) {
  if (!isoStr) return '--'
  const timePart = isoStr.includes('T') ? isoStr.split('T')[1] : isoStr
  const hour24 = parseInt(timePart.split(':')[0], 10)
  if (Number.isNaN(hour24)) return '--'
  const suffix = hour24 >= 12 ? 'PM' : 'AM'
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12
  return `${hour12} ${suffix}`
}

function formatDayMeta(dateStr) {
  const d = new Date(`${dateStr}T00:00:00`)
  return {
    day: d.toLocaleDateString('en-US', { weekday: 'short' }),
    full: d.toLocaleDateString('en-US', { month: 'short', day: '2-digit' }),
  }
}

function windTrendLabel(speed) {
  if (speed < 10) return 'calm'
  if (speed < 20) return 'breeze'
  if (speed < 32) return 'breezy'
  return 'gusty'
}

function uvTrendLabel(uv) {
  if (uv == null) return '--'
  if (uv <= 2) return 'low'
  if (uv <= 5) return 'moderate'
  if (uv <= 7) return 'high'
  return 'very high'
}

function pressureTrendLabel(hpa) {
  if (hpa == null) return '--'
  if (hpa < 1005) return 'low'
  if (hpa <= 1020) return 'stable'
  return 'high'
}

function humidityTrendLabel(rh) {
  if (rh < 40) return 'dry'
  if (rh <= 70) return 'optimal'
  return 'humid'
}

function buildAlerts(daily, current) {
  const alerts = []
  const rainyDays = daily.filter((d) => d.rain >= 60 || d.precipSum >= 10)
  if (rainyDays.length > 0) {
    const first = rainyDays[0]
    alerts.push({
      type: 'rain',
      title: first.precipSum >= 20 ? 'Heavy Rain Alert' : 'Rainfall Watch',
      when: `${first.day} · ${first.full}`,
      desc: `${first.precipSum} mm rain (${first.rain}% chance) expected. Cover harvested produce and delay pesticide spraying.`,
    })
  }

  const hotDays = daily.filter((d) => d.hi >= 35)
  if (hotDays.length > 0) {
    const hottest = hotDays.reduce((a, b) => (b.hi > a.hi ? b : a), hotDays[0])
    alerts.push({
      type: 'heat',
      title: 'Heatwave Watch',
      when: `${hottest.day} · ${hottest.full}`,
      desc: `Peak temperatures up to ${hottest.hi}°C forecast. Schedule irrigation early morning or late evening to reduce evaporation.`,
    })
  }

  const windyDays = daily.filter((d) => d.wind >= 22)
  if (windyDays.length > 0) {
    const windiest = windyDays.reduce((a, b) => (b.wind > a.wind ? b : a), windyDays[0])
    alerts.push({
      type: 'wind',
      title: 'High Wind Advisory',
      when: `${windiest.day} · ${windiest.full}`,
      desc: `Wind speeds up to ${windiest.wind} km/h expected. Secure polyhouse sheets, stakes, and avoid foliar spraying.`,
    })
  }

  const maxRainWeek = Math.max(...daily.map((d) => d.rain))
  const totalPrecipWeek = daily.reduce((sum, d) => sum + d.precipSum, 0)
  if (maxRainWeek < 25 && totalPrecipWeek < 3) {
    alerts.push({
      type: 'dry',
      title: 'Dry Spell Ahead',
      when: 'Next 7 days',
      desc: `Low rainfall (${totalPrecipWeek.toFixed(1)} mm total) expected this week. Plan supplemental soil moisture checks.`,
    })
  }

  if (alerts.length === 0) {
    alerts.push({
      type: 'clear',
      title: 'Favorable Field Conditions',
      when: 'Next 7 days',
      desc: `Current ${current.condition.toLowerCase()} at ${current.temperature}°C with mild winds (${current.windSpeed} km/h). No severe weather warnings.`,
    })
  }

  return alerts.slice(0, 4)
}

function buildFarmAdvice(daily, current) {
  const wetDays = daily.filter((d) => d.rain >= 55 || d.precipSum >= 5)
  const calmDryDays = daily.filter((d) => d.rain < 30 && d.wind < 18)
  const nextWet = wetDays[0]
  const bestSpray = calmDryDays[0] || daily[0]
  const hottest = daily.reduce((a, b) => (b.hi > a.hi ? b : a), daily[0])

  return [
    {
      key: 'irrigation',
      title: 'Irrigation Advice',
      tag: 'Water',
      body: nextWet
        ? `Rain expected on ${nextWet.day} (${nextWet.rain}% chance, ~${nextWet.precipSum} mm). Reduce irrigation ahead of showers to avoid waterlogging.`
        : `Dry conditions ahead (${daily.reduce((s, d) => s + d.precipSum, 0).toFixed(1)} mm 7-day total). Irrigate early morning before ${hottest.hi >= 32 ? '8 AM' : '10 AM'}.`,
    },
    {
      key: 'sowing',
      title: 'Field & Moisture',
      tag: 'Crops',
      body:
        current.humidity >= 75
          ? `High humidity (${current.humidity}%) increases fungal risk. Ensure good airflow between rows and inspect leaves regularly.`
          : `Humidity is ${current.humidity}% with highs around ${daily[0]?.hi ?? current.temperature}°C. Good window for routine weeding and inter-cultivation.`,
    },
    {
      key: 'pesticide',
      title: 'Spray Window',
      tag: 'Protection',
      body: nextWet
        ? `Avoid spraying on ${nextWet.day} due to ${nextWet.rain}% rain probability. Best spray window: ${bestSpray.day} (${bestSpray.wind} km/h wind, ${bestSpray.rain}% rain).`
        : `Ideal spraying conditions on ${bestSpray.day} with low rain risk (${bestSpray.rain}%) and ${bestSpray.wind} km/h wind.`,
    },
    {
      key: 'operations',
      title: 'Field Operations',
      tag: 'Operations',
      body:
        daily.some((d) => d.wind >= 22)
          ? `Stronger winds expected mid-week (up to ${Math.max(...daily.map((d) => d.wind))} km/h). Reinforce tall crop supports and nursery covers.`
          : `Manageable winds (${current.windSpeed}–${Math.max(...daily.map((d) => d.wind))} km/h) this week. Suitable for fertilizer top-dressing and harvesting.`,
    },
  ]
}

export async function fetchWeatherForecast({ latitude, longitude, signal } = {}) {
  assertOnline()

  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'wind_speed_10m',
      'precipitation',
      'weather_code',
      'pressure_msl',
    ].join(','),
    hourly: [
      'temperature_2m',
      'precipitation_probability',
      'weather_code',
      'relative_humidity_2m',
      'wind_speed_10m',
      'uv_index',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'precipitation_sum',
      'precipitation_probability_max',
      'wind_speed_10m_max',
      'sunrise',
      'sunset',
      'uv_index_max',
    ].join(','),
    timezone: 'auto',
    forecast_days: '7',
  })

  let response
  try {
    response = await fetch(`${FORECAST_URL}?${params.toString()}`, { signal })
  } catch (err) {
    if (err.name === 'AbortError') throw err
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      throw createWeatherError('offline', 'No internet connection. Please reconnect and try again.')
    }
    throw createWeatherError('api', 'Unable to reach Open-Meteo weather service. Please try again.')
  }

  if (!response.ok) {
    throw createWeatherError('api', `Weather service returned HTTP ${response.status}. Please try again.`)
  }

  const data = await response.json()
  if (data.error || !data.current || !data.hourly || !data.daily) {
    throw createWeatherError('api', data.reason || 'Incomplete weather data received from Open-Meteo.')
  }

  return normalizeWeatherResponse(data)
}

function normalizeWeatherResponse(data) {
  const { current, hourly, daily } = data

  const currentHourKey = typeof current.time === 'string' ? current.time.slice(0, 13) : ''
  let currentHourIdx = hourly.time.findIndex((t) => t.startsWith(currentHourKey))
  if (currentHourIdx < 0) currentHourIdx = 0

  const currentRainProb = Math.round(
    hourly.precipitation_probability?.[currentHourIdx] ??
      daily.precipitation_probability_max?.[0] ??
      0
  )
  const currentUvRaw = hourly.uv_index?.[currentHourIdx] ?? daily.uv_index_max?.[0] ?? null
  const currentUv = currentUvRaw != null ? Math.round(currentUvRaw) : null

  const currentInfo = getWeatherInfo(current.weather_code)
  const normalizedCurrent = {
    temperature: Math.round(current.temperature_2m),
    apparentTemperature: Math.round(current.apparent_temperature),
    humidity: Math.round(current.relative_humidity_2m),
    windSpeed: Math.round(current.wind_speed_10m),
    precipitation: Number((current.precipitation ?? 0).toFixed(1)),
    weatherCode: current.weather_code,
    condition: currentInfo.label,
    iconKey: currentInfo.iconKey,
    rainProbability: currentRainProb,
    uvIndex: currentUv,
    pressure: current.pressure_msl != null ? Math.round(current.pressure_msl) : null,
    sunrise: formatTime12h(daily.sunrise?.[0]),
    sunset: formatTime12h(daily.sunset?.[0]),
    time: current.time,
    trends: {
      temperature: `Feels ${Math.round(current.apparent_temperature)}°`,
      humidity: humidityTrendLabel(Math.round(current.relative_humidity_2m)),
      rain: `${Number((current.precipitation ?? 0).toFixed(1))} mm now`,
      wind: windTrendLabel(Math.round(current.wind_speed_10m)),
      uv: uvTrendLabel(currentUv),
      pressure: pressureTrendLabel(current.pressure_msl != null ? Math.round(current.pressure_msl) : null),
    },
  }

  // Next 7 two-hour intervals starting from current hour for Today's hourly strip
  const hourlyStrip = []
  for (let offset = 0; offset < 14; offset += 2) {
    const idx = currentHourIdx + offset
    if (idx >= hourly.time.length) break
    const code = hourly.weather_code?.[idx] ?? current.weather_code
    hourlyStrip.push({
      time: hourly.time[idx],
      h: offset === 0 ? 'Now' : formatHourShort(hourly.time[idx]),
      t: Math.round(hourly.temperature_2m[idx]),
      r: Math.round(hourly.precipitation_probability?.[idx] ?? 0),
      iconKey: getWeatherInfo(code).iconKey,
    })
  }

  // Daily 7-day forecast
  const normalizedDaily = daily.time.map((dateStr, i) => {
    const { day, full } = formatDayMeta(dateStr)
    const code = daily.weather_code?.[i] ?? 0
    const info = getWeatherInfo(code)

    // Average daily humidity from the 24 hourly slots for that date
    const dayHourIndices = []
    hourly.time.forEach((t, hIdx) => {
      if (t.startsWith(dateStr)) dayHourIndices.push(hIdx)
    })
    const avgHumidity =
      dayHourIndices.length > 0
        ? Math.round(
            dayHourIndices.reduce((sum, hIdx) => sum + (hourly.relative_humidity_2m?.[hIdx] ?? 0), 0) /
              dayHourIndices.length
          )
        : normalizedCurrent.humidity

    // 3-hour hourly breakdown for that day (used by Tomorrow's "View hourly plan")
    const dayHourly = dayHourIndices
      .filter((_, pos) => pos % 3 === 0)
      .map((hIdx) => ({
        h: formatHourShort(hourly.time[hIdx]),
        t: Math.round(hourly.temperature_2m[hIdx]),
        r: Math.round(hourly.precipitation_probability?.[hIdx] ?? 0),
        iconKey: getWeatherInfo(hourly.weather_code?.[hIdx] ?? code).iconKey,
      }))

    return {
      date: dateStr,
      day: i === 0 ? 'Today' : day,
      shortDay: day,
      full,
      weatherCode: code,
      cond: info.label,
      iconKey: info.iconKey,
      hi: Math.round(daily.temperature_2m_max[i]),
      lo: Math.round(daily.temperature_2m_min[i]),
      rain: Math.round(daily.precipitation_probability_max?.[i] ?? 0),
      precipSum: Number((daily.precipitation_sum?.[i] ?? 0).toFixed(1)),
      wind: Math.round(daily.wind_speed_10m_max?.[i] ?? 0),
      uvMax: daily.uv_index_max?.[i] != null ? Math.round(daily.uv_index_max[i]) : null,
      humidity: avgHumidity,
      sunrise: formatTime12h(daily.sunrise?.[i]),
      sunset: formatTime12h(daily.sunset?.[i]),
      hourly: dayHourly,
    }
  })

  return {
    timezone: data.timezone,
    current: normalizedCurrent,
    hourly: hourlyStrip,
    daily: normalizedDaily,
    alerts: buildAlerts(normalizedDaily, normalizedCurrent),
    farmAdvice: buildFarmAdvice(normalizedDaily, normalizedCurrent),
    fetchedAt: Date.now(),
  }
}

export async function searchLocations(query, { count = 6, signal } = {}) {
  const trimmed = query?.trim()
  if (!trimmed || trimmed.length < 2) return []

  assertOnline()

  const params = new URLSearchParams({
    name: trimmed,
    count: String(count),
    language: 'en',
    format: 'json',
  })

  let response
  try {
    response = await fetch(`${GEOCODING_URL}?${params.toString()}`, { signal })
  } catch (err) {
    if (err.name === 'AbortError') throw err
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      throw createWeatherError('offline', 'No internet connection while searching locations.')
    }
    throw createWeatherError('geocoding', 'Unable to search locations right now. Please try again.')
  }

  if (!response.ok) {
    throw createWeatherError('geocoding', `Location search failed (HTTP ${response.status}).`)
  }

  const data = await response.json()
  if (!Array.isArray(data.results)) return []

  return data.results.map((item) => ({
    id: String(item.id),
    name: item.name,
    admin1: item.admin1 || '',
    country: item.country || '',
    countryCode: item.country_code || '',
    latitude: item.latitude,
    longitude: item.longitude,
    timezone: item.timezone || '',
    source: 'manual',
    isDefault: false,
  }))
}

export async function reverseGeocode(latitude, longitude, { signal } = {}) {
  try {
    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      localityLanguage: 'en',
    })
    const response = await fetch(`${REVERSE_GEOCODING_URL}?${params.toString()}`, { signal })
    if (!response.ok) throw new Error('Reverse geocoding failed')
    const data = await response.json()
    const name = data.city || data.locality || data.principalSubdivision || 'Current Location'
    return {
      id: `gps-${latitude.toFixed(3)}-${longitude.toFixed(3)}`,
      name,
      admin1: data.principalSubdivision || '',
      country: data.countryName || '',
      latitude,
      longitude,
      source: 'gps',
      isDefault: false,
    }
  } catch {
    return {
      id: `gps-${latitude.toFixed(3)}-${longitude.toFixed(3)}`,
      name: 'Current Location',
      admin1: `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
      country: '',
      latitude,
      longitude,
      source: 'gps',
      isDefault: false,
    }
  }
}
