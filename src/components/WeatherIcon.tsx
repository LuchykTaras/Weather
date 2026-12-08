import { Cloud } from 'lucide-react'
import type { WeatherConditionDTO } from '../types/weather.types'
import styles from './weather.module.css'

export function WeatherIcon({ condition, size = 64 }: { condition?: WeatherConditionDTO; size?: number }) {
  return condition && /^[0-9]{2}[dn]$/.test(condition.icon)
    ? <img className={styles.weatherIcon} src={`https://openweathermap.org/img/wn/${condition.icon}@2x.png`} width={size} height={size} alt={condition.description} />
    : <Cloud size={size} aria-label="Немає іконки погоди" />
}
