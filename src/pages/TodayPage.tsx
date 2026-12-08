import { useQuery } from '@tanstack/react-query'
import { forecastOptions } from '../api/weatherQueries'
import { weatherError } from '../api/weatherApi'
import { CurrentWeatherCard } from '../components/CurrentWeatherCard'
import { HourlyForecastList } from '../components/HourlyForecastList'
import { NearbyPlacesGrid } from '../components/NearbyPlacesGrid'
import { LoadingState, ErrorState, WeatherGate } from '../components/States'
import { useWeatherContext } from '../hooks/useWeatherContext'
import type { CurrentWeatherDTO } from '../types/weather.types'
import { dateKey } from '../utils/weatherFormatters'
import styles from '../components/weather.module.css'

function TodayContent({ weather }: { weather: CurrentWeatherDTO }) {
  const { unit, selectCity } = useWeatherContext()
  const forecast = useQuery(forecastOptions(weather.coord))
  const now = Math.floor(Date.now() / 1000)
  const timezone = forecast.data?.city.timezone ?? weather.timezone
  const today = dateKey(now, timezone)
  const items = (forecast.data?.list ?? []).filter(item => item.dt >= now && dateKey(item.dt, timezone) === today)
  return <div className={styles.stack}>
    <CurrentWeatherCard weather={weather} unit={unit} />
    {forecast.isRefetchError && <p className={styles.notice}>Показуємо останній отриманий прогноз.</p>}
    {forecast.isPending ? <LoadingState label="Завантажуємо погодинний прогноз…" /> : forecast.isError && !forecast.data ? <ErrorState message={weatherError(forecast.error)} onRetry={() => { void forecast.refetch() }} /> : <HourlyForecastList items={items} timezone={timezone} unit={unit} title="Прогноз до кінця дня" />}
    <NearbyPlacesGrid weather={weather} unit={unit} onSelect={selectCity} />
  </div>
}
export function TodayPage() { return <WeatherGate>{weather => <TodayContent weather={weather} />}</WeatherGate> }
