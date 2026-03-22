import { OPENWEATHER_API_KEY } from '../../constants/config';

export interface WeatherData {
  temperature: number;
  condition:   string;
  description: string;
  humidity:    number;
  windSpeed:   number;
  icon:        string;
  city:        string;
}

export async function fetchWeatherByCoords(
  latitude: number,
  longitude: number,
): Promise<WeatherData> {
  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${OPENWEATHER_API_KEY}&units=metric`;
  const res  = await fetch(url);
  if (!res.ok) throw new Error(`Weather API error: ${res.status}`);
  const data = await res.json();
  return {
    temperature: Math.round(data.main.temp),
    condition:   data.weather[0].main,
    description: data.weather[0].description,
    humidity:    data.main.humidity,
    windSpeed:   Math.round(data.wind.speed),
    icon:        data.weather[0].icon,
    city:        data.name,
  };
}

export async function fetchWeatherByCity(city: string): Promise<WeatherData> {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${OPENWEATHER_API_KEY}&units=metric`;
  const res  = await fetch(url);
  if (!res.ok) throw new Error(`Weather API error: ${res.status}`);
  const data = await res.json();
  return {
    temperature: Math.round(data.main.temp),
    condition:   data.weather[0].main,
    description: data.weather[0].description,
    humidity:    data.main.humidity,
    windSpeed:   Math.round(data.wind.speed),
    icon:        data.weather[0].icon,
    city:        data.name,
  };
}
