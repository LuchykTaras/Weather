export interface Coordinates { lat: number; lon: number }
export type WeatherTarget = { kind: 'city'; city: string } | { kind: 'coords'; coords: Coordinates }
export type TemperatureUnit = 'C' | 'F'
export interface WeatherConditionDTO { id: number; main: string; description: string; icon: string }
export interface WeatherMainDTO {
  temp: number; feels_like: number; temp_min: number; temp_max: number;
  pressure: number; humidity: number
}
export interface WindDTO { speed: number; deg: number }
export interface CurrentWeatherDTO {
  id: number; name: string; dt: number; timezone: number; coord: Coordinates;
  main: WeatherMainDTO; wind: WindDTO;
  sys: { country: string; sunrise?: number; sunset?: number };
  weather: WeatherConditionDTO[];
}
export interface ForecastItemDTO {
  dt: number; dt_txt: string; main: WeatherMainDTO; wind: WindDTO;
  weather: WeatherConditionDTO[]; pop?: number
}
export interface ForecastResponseDTO {
  city: { id: number; name: string; country: string; timezone: number; coord: Coordinates };
  list: ForecastItemDTO[];
}
export interface NearbyWeatherDTO {
  id: number; name: string; coord: Coordinates; main: { temp: number };
  sys: { country: string }; weather: WeatherConditionDTO[];
}
export interface NearbyResponseDTO { list: NearbyWeatherDTO[] }
export interface DailyForecast {
  date: string; timestamp: number; items: ForecastItemDTO[];
  min: number; max: number; condition?: WeatherConditionDTO
}
