import type { Coordinates, WeatherTarget } from '../types/weather.types'

export const DEFAULT_CITY = 'Vinnytsia,UA'

export function targetFromParams(params: URLSearchParams): WeatherTarget | null {
  const latText = params.get('lat')?.trim()
  const lonText = params.get('lon')?.trim()
  if (latText && lonText) {
    const lat = Number(latText), lon = Number(lonText)
    if (Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
      return { kind: 'coords', coords: { lat, lon } }
    }
  }
  const city = params.get('city')?.trim()
  return city ? { kind: 'city', city } : null
}

export function paramsForCity(city: string): URLSearchParams {
  return new URLSearchParams({ city: city.trim() })
}

export function paramsForCoords(coords: Coordinates, city?: string): URLSearchParams {
  const params = new URLSearchParams({ lat: coords.lat.toFixed(2), lon: coords.lon.toFixed(2) })
  if (city) params.set('city', city)
  return params
}

export function getBrowserCoordinates(): Promise<Coordinates | null> {
  return new Promise(resolve => {
    if (!navigator.geolocation) { resolve(null); return }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: coords.latitude, lon: coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: false, timeout: 7000, maximumAge: 300000 },
    )
  })
}

export function distanceKm(a: Coordinates, b: Coordinates): number {
  const rad = Math.PI / 180
  const x = Math.sin((b.lat - a.lat) * rad / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((b.lon - a.lon) * rad / 2) ** 2
  return 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, x)))
}

const regionalCities = [
  { city: 'Vinnytsia,UA', lat: 49.233, lon: 28.468 },
  { city: 'Kyiv,UA', lat: 50.45, lon: 30.523 },
  { city: 'Zhytomyr,UA', lat: 50.254, lon: 28.659 },
  { city: 'Khmelnytskyi,UA', lat: 49.422, lon: 26.987 },
  { city: 'Cherkasy,UA', lat: 49.444, lon: 32.06 },
  { city: 'Kropyvnytskyi,UA', lat: 48.507, lon: 32.262 },
  { city: 'Lviv,UA', lat: 49.84, lon: 24.03 },
  { city: 'Odesa,UA', lat: 46.482, lon: 30.723 },
  { city: 'Ternopil,UA', lat: 49.55, lon: 25.594 },
  { city: 'Rivne,UA', lat: 50.619, lon: 26.251 },
  { city: 'Lutsk,UA', lat: 50.747, lon: 25.325 },
  { city: 'Chernivtsi,UA', lat: 48.292, lon: 25.936 },
  { city: 'Uzhhorod,UA', lat: 48.62, lon: 22.287 },
  { city: 'Ivano-Frankivsk,UA', lat: 48.922, lon: 24.711 },
  { city: 'Dnipro,UA', lat: 48.464, lon: 35.046 },
  { city: 'Kharkiv,UA', lat: 49.993, lon: 36.23 },
  { city: 'Poltava,UA', lat: 49.589, lon: 34.551 },
  { city: 'Sumy,UA', lat: 50.907, lon: 34.798 },
  { city: 'Chernihiv,UA', lat: 51.498, lon: 31.289 },
  { city: 'Mykolaiv,UA', lat: 46.975, lon: 31.995 },
  { city: 'Kherson,UA', lat: 46.635, lon: 32.616 },
  { city: 'Zaporizhzhia,UA', lat: 47.838, lon: 35.139 },
  { city: 'Donetsk,UA', lat: 48.015, lon: 37.803 },
  { city: 'Luhansk,UA', lat: 48.574, lon: 39.307 },
]

export function fallbackCities(coords: Coordinates): string[] {
  return regionalCities.map(city => ({ ...city, distance: distanceKm(coords, city) }))
    .filter(city => city.distance > 15)
    .sort((a, b) => a.distance - b.distance).slice(0, 4).map(city => city.city)
}
