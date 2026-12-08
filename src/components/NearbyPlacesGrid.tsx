import { useQueries, useQuery } from '@tanstack/react-query'
import { ArrowUpRight } from 'lucide-react'
import { currentOptions, nearbyOptions } from '../api/weatherQueries'
import type { CurrentWeatherDTO, NearbyWeatherDTO, TemperatureUnit } from '../types/weather.types'
import { fallbackCities, distanceKm } from '../utils/location'
import { formatTemperature } from '../utils/weatherFormatters'
import { EmptyState, LoadingState } from './States'
import { WeatherIcon } from './WeatherIcon'
import styles from './weather.module.css'

interface Props { weather: CurrentWeatherDTO; unit: TemperatureUnit; onSelect: (city: string) => void }

function NearbyCard({ item, unit, onSelect }: { item: NearbyWeatherDTO; unit: TemperatureUnit; onSelect: (city: string) => void }) {
  return <button className={styles.nearbyCard} type="button" onClick={() => onSelect(`${item.name}${item.sys.country ? `,${item.sys.country}` : ''}`)}>
    <WeatherIcon condition={item.weather[0]} size={53} /><span><strong>{item.name}</strong><small>{item.sys.country}</small></span><strong className={styles.nearbyTemp}>{formatTemperature(item.main.temp, unit)}</strong><ArrowUpRight size={16} />
  </button>
}

export function NearbyPlacesGrid({ weather, unit, onSelect }: Props) {
  const nearby = useQuery(nearbyOptions(weather.coord))
  const candidates = (nearby.data?.list ?? []).filter(item => item.id !== weather.id && item.name !== weather.name)
    .sort((a, b) => distanceKm(weather.coord, a.coord) - distanceKm(weather.coord, b.coord))
  const unique = candidates.filter((item, index, all) => all.findIndex(candidate => candidate.name === item.name && candidate.sys.country === item.sys.country) === index).slice(0, 4)
  const useFallback = nearby.isError || (nearby.isSuccess && unique.length < 4)
  const cities = fallbackCities(weather.coord)
  const fallback = useQueries({ queries: useFallback ? cities.map(city => currentOptions({ kind: 'city', city })) : [] })
  const items = useFallback ? fallback.flatMap(query => query.data ? [query.data] : []) : unique
  const loading = nearby.isPending || (useFallback && fallback.some(query => query.isPending))
  return <section className={styles.card}>
    <div className={styles.sectionHeading}><div><span className={styles.kicker}>NEARBY PLACES</span><h2>Погода поблизу</h2></div><span className={styles.subtle}>4 міста</span></div>
    {useFallback && <p className={styles.notice}>Сервіс пошуку поблизу недоступний або повернув недостатньо міст. Показуємо найближчі доступні обласні центри України зі списку.</p>}
    {loading ? <LoadingState label="Шукаємо міста…" /> : items.length === 0 ? <EmptyState message="Не вдалося отримати погоду для сусідніх міст." /> :
      <div className={styles.nearbyGrid}>{items.map(item => <NearbyCard key={item.id} item={item} unit={unit} onSelect={onSelect} />)}</div>}
    {!loading && items.length > 0 && items.length < 4 && <p className={styles.notice}>Для частини міст дані тимчасово недоступні.</p>}
  </section>
}
