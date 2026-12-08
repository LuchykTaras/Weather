import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router'
import { MapPin } from 'lucide-react'
import { forecastOptions } from '../api/weatherQueries'
import { weatherError } from '../api/weatherApi'
import { DailyForecastCards } from '../components/DailyForecastCards'
import { HourlyForecastList } from '../components/HourlyForecastList'
import { EmptyState, ErrorState, LoadingState, WeatherGate } from '../components/States'
import { useWeatherContext } from '../hooks/useWeatherContext'
import type { CurrentWeatherDTO } from '../types/weather.types'
import { formatCityDate, groupForecastByDay } from '../utils/weatherFormatters'
import styles from '../components/weather.module.css'

function ForecastContent({ weather }: { weather: CurrentWeatherDTO }) {
  const { unit } = useWeatherContext()
  const [params, setParams] = useSearchParams()
  const forecast = useQuery(forecastOptions(weather.coord))
  if (forecast.isPending) return <LoadingState label="Завантажуємо прогноз на 5 днів…" />
  if (forecast.isError && !forecast.data) return <ErrorState message={weatherError(forecast.error)} onRetry={() => { void forecast.refetch() }} />
  if (!forecast.data) return <EmptyState message="Прогноз відсутній." />
  const timezone = forecast.data.city.timezone
  const days = groupForecastByDay(forecast.data.list, timezone)
  const selected = days.find(day => day.date === params.get('day')) ?? days[0]
  if (!selected) return <EmptyState message="Прогноз на наступні дні відсутній." />
  const selectDay = (date: string) => setParams(previous => { const next = new URLSearchParams(previous); next.set('day', date); return next })
  return <div className={styles.stack}>
    <div className={styles.pageHeading}><span className={styles.kicker}>ПЛАНУЙТЕ НАПЕРЕД</span><h1><MapPin size={24} /> {weather.name}, {weather.sys.country}</h1><p>Дізнайтеся, якою буде погода найближчими днями.</p></div>
    {forecast.isRefetchError && <p className={styles.notice}>Показуємо останній отриманий прогноз.</p>}
    <DailyForecastCards days={days} selected={selected.date} onSelect={selectDay} timezone={timezone} unit={unit} />
    <HourlyForecastList items={selected.items} timezone={timezone} unit={unit} title={`Прогноз: ${formatCityDate(selected.timestamp, timezone)}`} />
  </div>
}
export function ForecastPage() { return <WeatherGate>{weather => <ForecastContent weather={weather} />}</WeatherGate> }
