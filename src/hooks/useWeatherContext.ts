import { useOutletContext } from 'react-router'
import type { UseQueryResult } from '@tanstack/react-query'
import type { CurrentWeatherDTO, TemperatureUnit } from '../types/weather.types'

export interface WeatherContextValue {
  current: UseQueryResult<CurrentWeatherDTO, Error>
  city: string
  unit: TemperatureUnit
  selectCity: (city: string) => void
  resetCity: () => void
}
export function useWeatherContext(): WeatherContextValue {
  return useOutletContext<WeatherContextValue>()
}
