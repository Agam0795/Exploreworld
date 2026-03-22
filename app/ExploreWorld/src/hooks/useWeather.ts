import { useState, useEffect, useCallback } from 'react';
import { config } from '../constants/config';
import { LocationCoords } from './useLocation';

export interface WeatherData {
  temperature: number;
  feelsLike: number;
  condition: string;
  description: string;
  icon: string;
  humidity: number;
  windSpeed: number;
  city: string;
}

export const useWeather = (coords: LocationCoords | null) => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    if (!coords || !config.weatherApiKey) return;

    setIsLoading(true);
    try {
      const url = `${config.weatherBaseUrl}/weather?lat=${coords.latitude}&lon=${coords.longitude}&appid=${config.weatherApiKey}&units=metric`;
      const res = await globalThis.fetch(url);
      if (!res.ok) throw new Error('Weather fetch failed');
      const data = await res.json();

      setWeather({
        temperature: Math.round(data.main.temp),
        feelsLike: Math.round(data.main.feels_like),
        condition: data.weather[0].main,
        description: data.weather[0].description,
        icon: data.weather[0].icon,
        humidity: data.main.humidity,
        windSpeed: data.wind.speed,
        city: data.name,
      });
    } catch {
      setError('Weather unavailable');
      // Provide mock weather so the UI doesn't break
      setWeather({
        temperature: 24,
        feelsLike: 22,
        condition: 'Clear',
        description: 'clear sky',
        icon: '01d',
        humidity: 45,
        windSpeed: 3.2,
        city: 'Your City',
      });
    } finally {
      setIsLoading(false);
    }
  }, [coords]);

  useEffect(() => { fetch(); }, [fetch]);

  return { weather, isLoading, error, refetch: fetch };
};
