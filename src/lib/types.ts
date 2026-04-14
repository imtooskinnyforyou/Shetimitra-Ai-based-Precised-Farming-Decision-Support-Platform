export interface Farmer {
  id: string;
  name: string;
  phone: string;
  language: 'en' | 'hi' | 'mr';
  location: {
    lat: number;
    lon: number;
  };
  landArea: number; // in acres
  soilType: 'Alluvial' | 'Black' | 'Red' | 'Laterite' | 'Sandy' | 'Clay' | 'Loamy';
  crops: string[];
}

export type AdvisoryStatus = 'good' | 'warning' | 'critical';

export interface Advisory {
  id: string;
  farmerId: string;
  timestamp: Date;
  advisoryText: string;
  actionType: 'irrigation' | 'sowing' | 'pest-control' | 'fertilizer';
  status: AdvisoryStatus;
  feedback?: 'useful' | 'not-useful';
  confidence?: number;
}

export interface WeatherData {
  date: Date;
  temp: number; // Celsius
  humidity: number; // %
  rainfall: number; // mm
  forecast: string;
}

export interface SensorReading {
  id: string;
  farmerId: string;
  type: 'soil-moisture' | 'temperature';
  timestamp: Date;
  value: number;
}

export interface CropCalendar {
  crop: string;
  sow_start: string; // MM-DD
  sow_end: string; // MM-DD
  harvest_start: string; // MM-DD
  harvest_end: string; // MM-DD
  water_req: number; // mm per season
}
