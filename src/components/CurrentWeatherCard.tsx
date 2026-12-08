import { Droplets, Gauge, Sunrise, Sunset, Timer, Wind, MapPin } from 'lucide-react'
import type { CurrentWeatherDTO, TemperatureUnit } from '../types/weather.types'
import { formatCityDate, formatCityTime, formatDayDuration, formatTemperature, formatWind } from '../utils/weatherFormatters'
import { WeatherIcon } from './WeatherIcon'
import styles from './weather.module.css'

interface Props { weather: CurrentWeatherDTO; unit: TemperatureUnit }

export function CurrentWeatherCard({ weather, unit }: Props) {
  const { main, sys, timezone, wind, dt } = weather
  const conditions = weather.weather[0]
  return <section className={`${styles.card} ${styles.hero}`} aria-labelledby="current-title">
    <div className={styles.heroTop}><span className={styles.eyebrow}>CURRENT WEATHER / ЗАРАЗ</span><span className={styles.heroDate}>{formatCityDate(dt, timezone)}</span></div>
    <div className={styles.heroMain}>
      <div className={styles.heroCity}><h1 id="current-title"><MapPin size={22} /> {weather.name}{sys.country ? `, ${sys.country}` : ''}</h1><div className={styles.bigTemp}>{formatTemperature(main.temp, unit)}<span>{unit}</span></div><p>Відчувається як {formatTemperature(main.feels_like, unit)}{unit}</p></div>
      <div className={styles.heroCondition}><WeatherIcon condition={conditions} size={130} /><strong>{conditions?.description ?? 'Немає опису'}</strong><small>Оновлено о {formatCityTime(dt, timezone)}</small></div>
    </div>
    <div className={styles.metrics}>
      <div><Sunrise size={20} /><span>Схід сонця</span><strong>{formatCityTime(sys.sunrise, timezone)}</strong></div>
      <div><Sunset size={20} /><span>Захід сонця</span><strong>{formatCityTime(sys.sunset, timezone)}</strong></div>
      <div><Timer size={20} /><span>Тривалість дня</span><strong>{formatDayDuration(sys.sunrise, sys.sunset)}</strong></div>
      <div><Droplets size={20} /><span>Вологість</span><strong>{main.humidity}%</strong></div>
      <div><Wind size={20} /><span>Вітер</span><strong>{formatWind(wind.speed, wind.deg)}</strong></div>
      <div><Gauge size={20} /><span>Тиск</span><strong>{main.pressure} гПа</strong></div>
    </div>
  </section>
}
