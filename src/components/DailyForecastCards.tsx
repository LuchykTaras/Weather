import type { DailyForecast, TemperatureUnit } from '../types/weather.types'
import { formatCityDate, formatTemperature } from '../utils/weatherFormatters'
import { WeatherIcon } from './WeatherIcon'
import styles from './weather.module.css'

interface Props { days: DailyForecast[]; selected: string; onSelect: (date: string) => void; timezone: number; unit: TemperatureUnit }
export function DailyForecastCards({ days, selected, onSelect, timezone, unit }: Props) {
  return <section className={styles.card}>
    <div className={styles.sectionHeading}><div><span className={styles.kicker}>5-DAY FORECAST</span><h2>Прогноз на 5 днів</h2></div><span className={styles.subtle}>Оберіть день</span></div>
    <div className={styles.dailyGrid}>{days.map(day => <button type="button" key={day.date} aria-pressed={selected === day.date} onClick={() => onSelect(day.date)} className={`${styles.dayCard} ${selected === day.date ? styles.selectedDay : ''}`}>
      <strong className={styles.dayDate}>{formatCityDate(day.timestamp, timezone)}</strong>
      <WeatherIcon condition={day.condition} size={72} />
      <span className={styles.dailyTemp}>{formatTemperature(day.max, unit)} <small>{formatTemperature(day.min, unit)}</small></span>
      <span className={styles.description}>{day.condition?.description ?? '—'}</span>
    </button>)}</div>
  </section>
}
