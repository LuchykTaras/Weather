import { AlertCircle, CloudOff, LoaderCircle, MapPinOff } from 'lucide-react'
import type { ReactNode } from 'react'
import { hasApiKey, httpStatus, weatherError } from '../api/weatherApi'
import { useWeatherContext } from '../hooks/useWeatherContext'
import type { CurrentWeatherDTO } from '../types/weather.types'
import styles from './weather.module.css'

export function LoadingState({ label = 'Завантажуємо погоду…' }: { label?: string }) {
  return <div className={`${styles.card} ${styles.loading}`} role="status"><LoaderCircle size={24} className={styles.spin} /><span>{label}</span><div className={styles.skeleton} /><div className={styles.skeleton} /></div>
}
export function EmptyState({ message }: { message: string }) {
  return <div className={styles.empty}><CloudOff size={24} aria-hidden="true" /><p>{message}</p></div>
}
export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return <div className={`${styles.card} ${styles.error}`} role="alert"><AlertCircle size={30} /><h2>Щось пішло не так</h2><p>{message}</p>{onRetry && <button className={styles.primary} onClick={onRetry}>Повторити запит</button>}</div>
}
export function CityNotFoundState({ city, onReset }: { city: string; onReset: () => void }) {
  return <section className={`${styles.card} ${styles.error}`} role="alert"><MapPinOff size={42} /><strong className={styles.errorCode}>404</strong><h2>Місто не знайдено</h2><p>«{city}» не знайдено. Введіть іншу назву міста.</p><button className={styles.primary} onClick={onReset}>Повернутися до Вінниці</button></section>
}
export function WeatherGate({ children }: { children: (weather: CurrentWeatherDTO) => ReactNode }) {
  const { current, city, resetCity } = useWeatherContext()
  if (!hasApiKey) return <ErrorState message="Додайте власний VITE_OWM_API_KEY до файлу .env і перезапустіть Vite. Інструкція є в README.md." />
  if (current.isPending) return <LoadingState label="Визначаємо місто та завантажуємо погоду…" />
  if (current.isError && !current.data) {
    return httpStatus(current.error) === 404 ? <CityNotFoundState city={city} onReset={resetCity} /> : <ErrorState message={weatherError(current.error)} onRetry={() => { void current.refetch() }} />
  }
  if (!current.data) return <EmptyState message="Дані погоди відсутні." />
  return <>{current.isRefetchError && <p className={styles.notice}>Не вдалося оновити погоду. Показуємо останні отримані дані.</p>}{children(current.data)}</>
}
