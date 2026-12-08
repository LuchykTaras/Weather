import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useNavigation, useSearchParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { CloudSun, MapPin } from 'lucide-react'
import { currentOptions } from '../api/weatherQueries'
import { hasApiKey } from '../api/weatherApi'
import { DEFAULT_CITY, getBrowserCoordinates, paramsForCity, paramsForCoords, targetFromParams } from '../utils/location'
import { SearchCityForm } from '../components/SearchCityForm'
import type { WeatherContextValue } from '../hooks/useWeatherContext'
import type { TemperatureUnit } from '../types/weather.types'
import styles from './layout.module.css'

export function RootLayout() {
  const [params, setParams] = useSearchParams()
  const navigation = useNavigation()
  const [unit, setUnit] = useState<TemperatureUnit>('C')
  const locationRequest = useRef(0)
  const target = targetFromParams(params)
  const hasTarget = target !== null
  const current = useQuery(currentOptions(target))
  const resolvedCity = current.data?.name ?? ''
  const cityParam = params.get('city') ?? ''
  const city = resolvedCity || cityParam

  useEffect(() => {
    if (hasTarget || !hasApiKey || navigation.state !== 'idle') return
    const request = ++locationRequest.current
    let active = true
    void getBrowserCoordinates().then(coords => {
      if (active && request === locationRequest.current) setParams(coords ? paramsForCoords(coords) : paramsForCity(DEFAULT_CITY), { replace: true })
    })
    return () => { active = false }
  }, [hasTarget, navigation.state, setParams])

  useEffect(() => {
    if (target?.kind !== 'coords' || cityParam || !resolvedCity) return
    setParams(previous => {
      const next = new URLSearchParams(previous)
      next.set('city', resolvedCity)
      return next
    }, { replace: true })
  }, [target?.kind, cityParam, resolvedCity, setParams])

  const selectCity = (value: string) => {
    locationRequest.current++
    setParams(paramsForCity(value))
  }
  const resetCity = () => selectCity(DEFAULT_CITY)
  const context: WeatherContextValue = { current, city, unit, selectCity, resetCity }
  const search = params.toString()
  const nav = (path: string) => ({ pathname: path, search: search ? `?${search}` : '' })
  const pending = navigation.state !== 'idle' || current.isFetching

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <NavLink to={nav('/')} className={styles.brand}><span className={styles.brandIcon}><CloudSun size={28} /></span><span>MY WEATHER<small>Твій прогноз щодня</small></span></NavLink>
          <SearchCityForm city={city} pending={pending} onSearch={selectCity} />
          <div className={styles.units} aria-label="Одиниці температури">
            {(['C', 'F'] as const).map(value => <button key={value} type="button" onClick={() => setUnit(value)} aria-pressed={unit === value} className={unit === value ? styles.unitActive : ''}>°{value}</button>)}
          </div>
        </div>
        <div className={styles.navBar}>
          <nav className={styles.navInner} aria-label="Основна навігація">
            <NavLink end to={nav('/')} className={({ isActive }) => isActive ? styles.active : ''}>Сьогодні <small>Today</small></NavLink>
            <NavLink to={nav('/forecast')} className={({ isActive }) => isActive ? styles.active : ''}>5 днів <small>5-day forecast</small></NavLink>
            {city && <span className={styles.location}><MapPin size={15} /> {city}{current.data?.sys.country ? `, ${current.data.sys.country}` : ''}</span>}
          </nav>
        </div>
      </header>
      <main className={styles.main} aria-busy={pending}><Outlet context={context} /></main>
      <footer className={styles.footer}><span>MY WEATHER · Навчальний React SPA</span><a href="https://openweathermap.org/" target="_blank" rel="noreferrer">Дані OpenWeather ↗</a></footer>
    </div>
  )
}
