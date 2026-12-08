import type { ForecastItemDTO, TemperatureUnit } from '../types/weather.types'
import { formatCityTime, formatTemperature, formatWind } from '../utils/weatherFormatters'
import { EmptyState } from './States'
import { WeatherIcon } from './WeatherIcon'
import styles from './weather.module.css'

interface Props { items: ForecastItemDTO[]; timezone: number; unit: TemperatureUnit; title?: string }

export function HourlyForecastList({ items, timezone, unit, title = 'Погодинний прогноз' }: Props) {
  return <section className={styles.card}>
    <div className={styles.sectionHeading}><div><span className={styles.kicker}>HOURLY</span><h2>{title}</h2></div><span className={styles.subtle}>Крок 3 години</span></div>
    {!items.length ? <EmptyState message="На цей день більше немає прогнозних інтервалів. Перегляньте прогноз на наступні дні." /> :
      <div className={styles.hourlyScroll} tabIndex={0} role="region" aria-label="Погодинний прогноз, горизонтальна прокрутка">
        <table className={styles.hourlyTable}>
          <thead><tr><th scope="col">Час</th>{items.map(item => <th scope="col" key={item.dt}>{formatCityTime(item.dt, timezone)}</th>)}</tr></thead>
          <tbody>
            <tr><th scope="row">Погода</th>{items.map(item => <td key={item.dt}><WeatherIcon condition={item.weather[0]} size={56} /><span className={styles.description}>{item.weather[0]?.description ?? '—'}</span></td>)}</tr>
            <tr><th scope="row">Температура, °{unit}</th>{items.map(item => <td className={styles.tableTemp} key={item.dt}>{formatTemperature(item.main.temp, unit)}</td>)}</tr>
            <tr><th scope="row">Відчувається, °{unit}</th>{items.map(item => <td key={item.dt}>{formatTemperature(item.main.feels_like, unit)}</td>)}</tr>
            <tr><th scope="row">Вітер</th>{items.map(item => <td key={item.dt}>{formatWind(item.wind.speed, item.wind.deg)}</td>)}</tr>
          </tbody>
        </table>
      </div>}
  </section>
}
