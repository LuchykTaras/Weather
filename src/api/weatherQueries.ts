import { queryOptions, QueryClient } from '@tanstack/react-query'
import { getCurrentWeather, getForecast, getNearby, hasApiKey, httpStatus } from './weatherApi'
import type { Coordinates, WeatherTarget } from '../types/weather.types'

export const STALE_TIME = 5 * 60 * 1000
export const queryClient = new QueryClient({
  defaultOptions: { queries: {
    staleTime: STALE_TIME,
    gcTime: 30 * 60 * 1000,
    retry: (count, error) => { const status = httpStatus(error); return count < 1 && (status === undefined || status >= 500) },
    retryOnMount: false,
    refetchOnWindowFocus: false,
  } },
})

export function currentOptions(target: WeatherTarget | null) {
  const key = target?.kind === 'city' ? ['city', target.city.toLowerCase()] : ['coords', target?.coords.lat, target?.coords.lon]
  return queryOptions({
    queryKey: ['weather', 'current', ...key],
    queryFn: ({ signal }) => {
      if (!target) throw new Error('Location is required')
      return getCurrentWeather(target, signal)
    },
    enabled: Boolean(target && hasApiKey), staleTime: STALE_TIME,
  })
}

export function forecastOptions(coords: Coordinates | null) {
  return queryOptions({
    queryKey: ['weather', 'forecast', coords?.lat, coords?.lon],
    queryFn: ({ signal }) => { if (!coords) throw new Error('Coordinates are required'); return getForecast(coords, signal) },
    enabled: Boolean(coords && hasApiKey), staleTime: STALE_TIME,
  })
}

export function nearbyOptions(coords: Coordinates) {
  return queryOptions({
    queryKey: ['weather', 'nearby', coords.lat, coords.lon],
    queryFn: ({ signal }) => getNearby(coords, signal),
    enabled: hasApiKey, staleTime: STALE_TIME, retry: false,
  })
}
