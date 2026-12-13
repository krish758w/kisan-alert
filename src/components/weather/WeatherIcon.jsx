import React from 'react'
import {
  Sun,
  CloudSun,
  Cloud,
  Cloudy,
  CloudDrizzle,
  CloudRain,
  CloudSnow,
  CloudLightning,
} from 'lucide-react'

const ICON_MAP = {
  sun: Sun,
  'cloud-sun': CloudSun,
  cloud: Cloud,
  cloudy: Cloudy,
  drizzle: CloudDrizzle,
  rain: CloudRain,
  snow: CloudSnow,
  storm: CloudLightning,
}

export default function WeatherIcon({ iconKey, className = 'w-5 h-5' }) {
  const Icon = ICON_MAP[iconKey] || CloudSun
  return <Icon className={className} />
}
