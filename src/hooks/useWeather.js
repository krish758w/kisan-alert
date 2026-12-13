import { useEffect } from 'react'
import { useWeatherContext } from '../context/WeatherContext'

export default function useWeather() {
  const ctx = useWeatherContext()
  const { registerConsumer } = ctx

  useEffect(() => {
    registerConsumer()
  }, [registerConsumer])

  return ctx
}
