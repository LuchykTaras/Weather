import type { DailyForecast, ForecastItemDTO, TemperatureUnit } from '../types/weather.types'

export function cityDate(unixSeconds: number, offset: number): Date {
  return new Date((unixSeconds + offset) * 1000)
}
export function dateKey(unixSeconds: number, offset: number): string {
  return cityDate(unixSeconds, offset).toISOString().slice(0, 10)
}
export function formatCityTime(unixSeconds: number | undefined, offset: number): string {
  if (unixSeconds === undefined) return '—'
  return cityDate(unixSeconds, offset).toISOString().slice(11, 16)
}
export function formatCityDate(unixSeconds: number, offset: number): string {
  return new Intl.DateTimeFormat('uk-UA', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(cityDate(unixSeconds, offset))
}
export function formatDayDuration(sunrise?: number, sunset?: number): string {
  if (sunrise === undefined || sunset === undefined || sunset < sunrise) return '—'
  const minutes = Math.round((sunset - sunrise) / 60)
  return `${Math.floor(minutes / 60)} год ${minutes % 60} хв`
}
export function degToCompass(deg: number): string {
  const directions = ['Пн', 'Пн-Сх', 'Сх', 'Пд-Сх', 'Пд', 'Пд-Зх', 'Зх', 'Пн-Зх']
  return directions[Math.round((((deg % 360) + 360) % 360) / 45) % 8]
}
export function formatTemperature(celsius: number, unit: TemperatureUnit): string {
  const value = Math.round(unit === 'F' ? celsius * 9 / 5 + 32 : celsius)
  return `${value}°`
}
export function formatWind(speed: number, deg: number): string {
  return `${Math.round(speed * 3.6)} км/год ${degToCompass(deg)}`
}
export function groupForecastByDay(list: ForecastItemDTO[], timezone: number): DailyForecast[] {
  const groups = new Map<string, ForecastItemDTO[]>()
  for (const item of [...list].sort((a, b) => a.dt - b.dt)) {
    const key = dateKey(item.dt, timezone)
    const group = groups.get(key) ?? []
    group.push(item)
    groups.set(key, group)
  }
  return [...groups.entries()].map(([date, items]) => {
    const noon = items.reduce((best, item) => {
      const distance = (entry: ForecastItemDTO) => Math.abs(cityDate(entry.dt, timezone).getUTCHours() - 12)
      return distance(item) < distance(best) ? item : best
    })
    return {
      date, timestamp: items[0].dt, items,
      min: Math.min(...items.map(item => item.main.temp_min ?? item.main.temp)),
      max: Math.max(...items.map(item => item.main.temp_max ?? item.main.temp)),
      condition: noon.weather[0],
    }
  }).slice(0, 5)
}
