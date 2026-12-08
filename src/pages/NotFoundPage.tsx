import { Link, useSearchParams } from 'react-router'
import { CloudOff } from 'lucide-react'
import styles from '../components/weather.module.css'

export function NotFoundPage() {
  const [params] = useSearchParams()
  return <section className={`${styles.card} ${styles.error}`}><CloudOff size={44} /><strong className={styles.errorCode}>404</strong><h1>Сторінку не знайдено</h1><p>Такого маршруту в My Weather немає.</p><Link className={styles.primary} to={{ pathname: '/', search: params.size ? `?${params.toString()}` : '' }}>На головну</Link></section>
}
