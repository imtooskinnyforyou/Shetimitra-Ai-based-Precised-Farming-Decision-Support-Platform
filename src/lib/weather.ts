/**
 * OpenWeatherMap API integration.
 * Requires OPENWEATHER_API_KEY in .env.local
 *
 * Usage (server-side only):
 *   import { fetchWeather } from '@/lib/weather';
 *   const weather = await fetchWeather(28.6139, 77.2090);
 */

import type { WeatherData } from './types';

const API_KEY = process.env.OPENWEATHER_API_KEY;
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

interface OWMCurrentResponse {
  main: { temp: number; humidity: number };
  rain?: { '1h'?: number; '3h'?: number };
  weather: Array<{ description: string }>;
  dt: number;
}

interface OWMForecastResponse {
  list: Array<{
    dt: number;
    main: { temp: number; humidity: number };
    rain?: { '3h'?: number };
    weather: Array<{ description: string }>;
  }>;
}

export async function fetchWeather(lat: number, lon: number): Promise<WeatherData> {
  if (!API_KEY) {
    console.warn('OPENWEATHER_API_KEY not set — returning mock weather data.');
    return {
      date: new Date(),
      temp: 32,
      humidity: 65,
      rainfall: 0,
      forecast: 'Sunny and clear skies (mock data)',
    };
  }

  const res = await fetch(
    `${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`,
    { next: { revalidate: 1800 } } // Cache for 30 minutes
  );

  if (!res.ok) {
    throw new Error(`OpenWeatherMap API error: ${res.status} ${res.statusText}`);
  }

  const data: OWMCurrentResponse = await res.json();

  return {
    date: new Date(data.dt * 1000),
    temp: Math.round(data.main.temp),
    humidity: data.main.humidity,
    rainfall: data.rain?.['1h'] ?? data.rain?.['3h'] ?? 0,
    forecast: data.weather[0]?.description ?? 'Unknown',
  };
}

export async function fetchForecast(
  lat: number,
  lon: number,
  days = 7
): Promise<WeatherData[]> {
  if (!API_KEY) {
    // Return mock 7-day forecast
    return Array.from({ length: days }, (_, i) => ({
      date: new Date(Date.now() + i * 86400000),
      temp: 28 + Math.round(Math.random() * 8),
      humidity: 60 + Math.round(Math.random() * 20),
      rainfall: Math.random() > 0.7 ? Math.round(Math.random() * 20) : 0,
      forecast: i % 3 === 0 ? 'Light rain' : 'Partly cloudy',
    }));
  }

  const res = await fetch(
    `${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`,
    { next: { revalidate: 3600 } }
  );

  if (!res.ok) {
    throw new Error(`OpenWeatherMap forecast API error: ${res.status}`);
  }

  const data: OWMForecastResponse = await res.json();

  // Take one reading per day (noon)
  const daily: WeatherData[] = [];
  const seen = new Set<string>();

  for (const item of data.list) {
    const date = new Date(item.dt * 1000);
    const dayKey = date.toDateString();
    if (!seen.has(dayKey)) {
      seen.add(dayKey);
      daily.push({
        date,
        temp: Math.round(item.main.temp),
        humidity: item.main.humidity,
        rainfall: item.rain?.['3h'] ?? 0,
        forecast: item.weather[0]?.description ?? '',
      });
      if (daily.length >= days) break;
    }
  }

  return daily;
}
