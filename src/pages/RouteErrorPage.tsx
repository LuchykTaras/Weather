import { isRouteErrorResponse, useRouteError, Link } from 'react-router'
import styles from '../components/weather.module.css'

export function RouteErrorPage() {
  const error = useRouteError()
  return <main className={styles.routeError}><section className={`${styles.card} ${styles.error}`}><strong className={styles.errorCode}>{isRouteErrorResponse(error) ? error.status : 'Oops'}</strong><h1>Помилка застосунку</h1><p>Не вдалося відкрити сторінку. Поверніться на головну та спробуйте ще раз.</p><Link className={styles.primary} to="/">На головну</Link></section></main>
}
