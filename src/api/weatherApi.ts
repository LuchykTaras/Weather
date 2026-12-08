import axios from 'axios'
import type { Coordinates, CurrentWeatherDTO, ForecastResponseDTO, NearbyResponseDTO, WeatherTarget } from '../types/weather.types'

const apiKey = import.meta.env.VITE_OWM_API_KEY?.trim()
export const hasApiKey = Boolean(apiKey && apiKey !== 'your_openweathermap_api_key_here')

const weatherClient = axios.create({
  baseURL: import.meta.env.VITE_OWM_BASE_URL || 'https://api.openweathermap.org/data/2.5',
  timeout: 12000,
  params: { appid: apiKey, units: 'metric', lang: 'uk' },
})

export async function getCurrentWeather(target: WeatherTarget, signal?: AbortSignal): Promise<CurrentWeatherDTO> {
  const params = target.kind === 'city' ? { q: target.city } : target.coords
  const { data } = await weatherClient.get<CurrentWeatherDTO>('/weather', { params, signal })
  return data
}

export async function getForecast(coords: Coordinates, signal?: AbortSignal): Promise<ForecastResponseDTO> {
  const { data } = await weatherClient.get<ForecastResponseDTO>('/forecast', { params: { ...coords, cnt: 40 }, signal })
  return data
}

export async function getNearby(coords: Coordinates, signal?: AbortSignal): Promise<NearbyResponseDTO> {
  const { data } = await weatherClient.get<NearbyResponseDTO>('/find', { params: { ...coords, cnt: 10 }, signal })
  return data
}

export function httpStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined
}

export function weatherError(error: unknown): string {
  switch (httpStatus(error)) {
    case 401: return 'API-ключ не активний, неправильний або не має доступу до цього API. Перевірте підписку та ключ у .env.'
    case 403: return 'Доступ до цього API заборонено. Перевірте тариф OpenWeather.'
    case 404: return 'Місто або дані прогнозу не знайдено.'
    case 429: return 'Ліміт запитів вичерпано. Спробуйте пізніше.'
    default: return 'Не вдалося отримати погоду. Перевірте інтернет-з’єднання та повторіть запит.'
  }
}
