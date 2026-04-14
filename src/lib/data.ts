import type { Farmer, Advisory, SensorReading, WeatherData, CropCalendar } from './types';

export const mockFarmer: Farmer = {
  id: 'farmer-001',
  name: 'Rajesh Kumar',
  phone: '+919876543210',
  language: 'hi',
  location: { lat: 28.6139, lon: 77.2090 },
  landArea: 5,
  soilType: 'Alluvial',
  crops: ['Wheat', 'Rice'],
};

export const mockAdvisories: Advisory[] = [
  {
    id: 'adv-001',
    farmerId: 'farmer-001',
    timestamp: new Date(new Date().setDate(new Date().getDate() - 1)),
    advisoryText: 'Heavy rainfall expected. Delay irrigation for 2 days.',
    actionType: 'irrigation',
    status: 'warning',
    feedback: 'useful',
    confidence: 0.85
  },
  {
    id: 'adv-002',
    farmerId: 'farmer-001',
    timestamp: new Date(new Date().setDate(new Date().getDate() - 3)),
    advisoryText: 'Optimal time to apply nitrogen fertilizer.',
    actionType: 'fertilizer',
    status: 'good',
    feedback: 'useful',
    confidence: 0.90
  },
  {
    id: 'adv-003',
    farmerId: 'farmer-001',
    timestamp: new Date(new Date().setDate(new Date().getDate() - 5)),
    advisoryText: 'Low soil moisture detected. Irrigate within 24 hours.',
    actionType: 'irrigation',
    status: 'critical',
    feedback: 'not-useful',
    confidence: 0.95
  },
];

export const mockTodayAdvisory: Advisory = {
  id: 'adv-today',
  farmerId: 'farmer-001',
  timestamp: new Date(),
  advisoryText: 'Soil moisture is low. It is recommended to irrigate the wheat crop within the next 24 hours.',
  actionType: 'irrigation',
  status: 'critical',
  confidence: 0.92
}

export const mockSensorReadings: SensorReading[] = Array.from({ length: 24 }, (_, i) => ({
  id: `sr-${i}`,
  farmerId: 'farmer-001',
  type: 'soil-moisture',
  timestamp: new Date(new Date().setHours(new Date().getHours() - (24 - i))),
  value: 30 + Math.random() * 40 + (i > 18 ? -15 * Math.random() : 0), // Simulate a drop in moisture
}));

export const mockWeather: WeatherData = {
  date: new Date(),
  temp: 32,
  humidity: 65,
  rainfall: 0,
  forecast: 'Sunny and clear skies',
};

export const mockCropCalendar: CropCalendar[] = [
  { crop: 'Wheat', sow_start: '10-15', sow_end: '11-15', harvest_start: '03-15', harvest_end: '04-15', water_req: 450 },
  { crop: 'Rice', sow_start: '06-01', sow_end: '07-01', harvest_start: '10-01', harvest_end: '11-01', water_req: 1200 },
  { crop: 'Maize', sow_start: '06-15', sow_end: '07-15', harvest_start: '09-15', harvest_end: '10-15', water_req: 600 },
  { crop: 'Sugarcane', sow_start: '01-01', sow_end: '03-01', harvest_start: '12-01', harvest_end: '03-31', water_req: 2000 },
];

export const mockFarmers: Farmer[] = [
  { ...mockFarmer },
  { 
    id: 'farmer-002', 
    name: 'Sita Devi', 
    phone: '+919123456789', 
    language: 'mr', 
    location: { lat: 18.5204, lon: 73.8567 },
    landArea: 3, 
    soilType: 'Black', 
    crops: ['Sugarcane']
  },
  { 
    id: 'farmer-003', 
    name: 'Amit Singh', 
    phone: '+919988776655', 
    language: 'en', 
    location: { lat: 26.8467, lon: 80.9462 },
    landArea: 10,
    soilType: 'Laterite', 
    crops: ['Maize', 'Wheat'] 
  }
];
