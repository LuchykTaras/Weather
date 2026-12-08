import test from 'node:test'
import assert from 'node:assert/strict'
import { dateKey, formatCityTime, formatDayDuration, degToCompass, formatTemperature, formatWind, groupForecastByDay } from '../.test-build/utils/weatherFormatters.js'
import { DEFAULT_CITY, targetFromParams, paramsForCity, paramsForCoords, distanceKm, fallbackCities } from '../.test-build/utils/location.js'

const epoch = iso => Date.parse(iso) / 1000
const item = (iso, temp, icon = '01d') => ({ dt: epoch(iso), dt_txt: iso, main: { temp, feels_like: temp, temp_min: temp - 1, temp_max: temp + 1, humidity: 50, pressure: 1013 }, wind: { speed: 3, deg: 90 }, weather: [{ id: 800, main: 'Clear', description: 'Clear', icon }] })

test('local time and date across midnight', () => {
  const value = epoch('2026-12-08T23:00:00Z')
  assert.equal(dateKey(value, 7200), '2026-12-09')
  assert.equal(formatCityTime(value, 7200), '01:00')
  assert.equal(formatCityTime(value, -18000), '18:00')
  assert.equal(formatCityTime(undefined, 0), '—')
})
test('sunrise/sunset duration and missing data', () => {
  assert.equal(formatDayDuration(0, 36360), '10 год 6 хв')
  assert.equal(formatDayDuration(undefined, 0), '—')
  assert.equal(formatDayDuration(60, 0), '—')
})
test('temperature and wind conversion', () => {
  assert.equal(formatTemperature(0, 'F'), '32°')
  assert.equal(formatTemperature(-40, 'F'), '-40°')
  assert.equal(formatTemperature(1.6, 'C'), '2°')
  assert.equal(degToCompass(360), 'Пн')
  assert.equal(degToCompass(-90), 'Зх')
  assert.equal(formatWind(3, 90), '11 км/год Сх')
})
test('forecast grouping uses city local date, sorted intervals and extremes', () => {
  const days = groupForecastByDay([item('2026-12-09T10:00:00Z', 6, '02d'), item('2026-12-08T21:00:00Z', -1), item('2026-12-08T23:00:00Z', 1)], 7200)
  assert.equal(days.length, 2)
  assert.equal(days[0].date, '2026-12-08')
  assert.equal(days[1].date, '2026-12-09')
  assert.equal(days[1].min, 0)
  assert.equal(days[1].max, 7)
  assert.equal(days[1].condition.icon, '02d')
})
test('40 intervals yield at most five cards and empty data stays empty', () => {
  const start = epoch('2026-12-08T21:00:00Z')
  const items = Array.from({ length: 40 }, (_, index) => item(new Date((start + index * 10800) * 1000).toISOString(), index))
  assert.equal(groupForecastByDay(items, 0).length, 5)
  assert.deepEqual(groupForecastByDay([], 0), [])
})
test('city search parameter encoding and coordinate validation', () => {
  assert.deepEqual(targetFromParams(paramsForCity('  Вінниця,UA ')), { kind: 'city', city: 'Вінниця,UA' })
  assert.deepEqual(targetFromParams(paramsForCoords({ lat: 0, lon: 0 })), { kind: 'coords', coords: { lat: 0, lon: 0 } })
  assert.equal(targetFromParams(new URLSearchParams()), null)
  assert.deepEqual(targetFromParams(new URLSearchParams('lat=999&lon=20&city=Kyiv')), { kind: 'city', city: 'Kyiv' })
  assert.equal(DEFAULT_CITY, 'Vinnytsia,UA')
})
test('distance and four regional fallback cities exclude current city', () => {
  const vinnytsia = { lat: 49.233, lon: 28.468 }
  assert.equal(distanceKm(vinnytsia, vinnytsia), 0)
  const cities = fallbackCities(vinnytsia)
  assert.equal(cities.length, 4)
  assert.equal(new Set(cities).size, 4)
  assert.ok(!cities.includes(DEFAULT_CITY))
  assert.ok(cities.includes('Zhytomyr,UA'))
})
