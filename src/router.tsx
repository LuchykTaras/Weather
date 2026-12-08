import { createBrowserRouter, type LoaderFunctionArgs } from 'react-router'
import { RootLayout } from './layouts/RootLayout'
import { TodayPage } from './pages/TodayPage'
import { ForecastPage } from './pages/ForecastPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { RouteErrorPage } from './pages/RouteErrorPage'
import { LoadingState } from './components/States'
import { currentOptions, queryClient } from './api/weatherQueries'
import { hasApiKey } from './api/weatherApi'
import { targetFromParams } from './utils/location'

async function weatherLoader({ request }: LoaderFunctionArgs) {
  const target = targetFromParams(new URL(request.url).searchParams)
  if (target && hasApiKey) {
    try { await queryClient.ensureQueryData(currentOptions(target)) }
    catch { /* The query error is rendered by WeatherGate. */ }
  }
  return null
}

export const router = createBrowserRouter([
  {
    path: '/', Component: RootLayout, errorElement: <RouteErrorPage />,
    children: [
      { index: true, Component: TodayPage, loader: weatherLoader, hydrateFallbackElement: <LoadingState label="Завантажуємо прогноз" /> },
      { path: 'forecast', Component: ForecastPage, loader: weatherLoader, hydrateFallbackElement: <LoadingState label="Завантажуємо прогноз" /> },
      { path: '*', Component: NotFoundPage },
    ],
  },
])
