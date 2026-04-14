'use server';

import { farmAdvisorChat } from '@/ai/flows/farm-advisor-chat';
import type { FarmAdvisorChatInput, FarmAdvisorChatOutput } from '@/ai/flows/farm-advisor-chat';
import { fetchWeather, fetchForecast } from '@/lib/weather';
import { mockWeather } from '@/lib/data';
import { cropDataset } from '@/lib/crop-dataset';
import { governmentSchemes, marketAdvice, soilFertilizerTips } from '@/lib/farm-advisor-data';

export async function chatAdvisorAction(input: FarmAdvisorChatInput): Promise<FarmAdvisorChatOutput> {
  try {
    const weatherSummary = await getWeatherSummary(input.location);
    const request = { ...input, weatherSummary };
    return await farmAdvisorChat(request);
  } catch (error) {
    console.error('Error in chatAdvisorAction:', error);
    return getFallbackChatResponse(input);
  }
}

async function getWeatherSummary(location?: string) {
  if (!location) {
    return `Current weather: ${mockWeather.forecast}, ${mockWeather.temp}°C, humidity ${mockWeather.humidity}%.`;
  }

  const coords = parseLocation(location);
  if (coords) {
    try {
      const weather = await fetchWeather(coords.lat, coords.lon);
      const forecast = await fetchForecast(coords.lat, coords.lon, 3);
      const forecastSummary = forecast.map((item) => `${item.date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}: ${item.forecast}, ${item.temp}°C`).join('; ');
      return `Current weather: ${weather.forecast}, ${weather.temp}°C, humidity ${weather.humidity}%. 3-day forecast: ${forecastSummary}`;
    } catch (error) {
      console.warn('Weather fetch failed, using mock weather.', error);
    }
  }

  return `Current weather: ${mockWeather.forecast}, ${mockWeather.temp}°C, humidity ${mockWeather.humidity}%.`;
}

function parseLocation(location: string) {
  const coords = location.split(',').map((part) => parseFloat(part.trim()));
  if (coords.length === 2 && coords.every((value) => !Number.isNaN(value))) {
    return { lat: coords[0], lon: coords[1] };
  }
  return null;
}

function getFallbackChatResponse(input: FarmAdvisorChatInput): FarmAdvisorChatOutput {
  const cropData = input.crop ? (cropDataset as Record<string, any>)[input.crop.toLowerCase()] : null;
  const schemeSummary = governmentSchemes.map((scheme) => `${scheme.name}: ${scheme.description}`).join(' ');
  const marketTip = marketAdvice[0];
  const fertilizerTip = soilFertilizerTips[0];
  const weatherText = input.location ? `Use local weather forecasts for ${input.location}.` : 'Use local weather forecasts regularly.';

  return {
    answer: `AI service is unavailable right now. Based on your question, please use the app features and local advisory services. ${weatherText}`,
    cropRecommendations: cropData ? `For ${input.crop}, aim for balanced NPK around ${Math.round(cropData.N)}-${Math.round(cropData.P)}-${Math.round(cropData.K)} and choose varieties suited to your region.` : 'Use crop advice and local market trends to choose suitable crops.',
    irrigationAlerts: 'Monitor soil moisture and irrigate before stress appears. Avoid overwatering during cloudy days.',
    fertilizerAdvice: fertilizerTip,
    marketSuggestions: marketTip,
    governmentSchemes: schemeSummary,
    followUp: 'Try the “Consult an Expert” section or post your question in the Community forum for more support.',
  };
}
