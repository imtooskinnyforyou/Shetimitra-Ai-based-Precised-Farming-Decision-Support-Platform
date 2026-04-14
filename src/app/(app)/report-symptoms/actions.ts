"use server";

import { analyzeSymptomsAndRecommendTreatment } from '@/ai/flows/analyze-symptoms-and-recommend-treatment';
import type { AnalyzeSymptomsInput } from '@/ai/flows/analyze-symptoms-and-recommend-treatment';
import { cropDataset } from '@/lib/crop-dataset';

export async function analyzeSymptomsAction(input: Omit<AnalyzeSymptomsInput, 'location'>) {
  try {
    const fullInput: AnalyzeSymptomsInput = {
      ...input,
      location: 'Unknown' // Since location is not provided, use generic
    };
    const result = await analyzeSymptomsAndRecommendTreatment(fullInput);
    return result;
  } catch (error) {
    console.error("Error in analyzeSymptomsAction:", error);
    // Fallback using dataset for preventive recommendations
    return getFallbackSymptomAnalysis(input);
  }
}

function getFallbackSymptomAnalysis(input: Omit<AnalyzeSymptomsInput, 'location'>) {
  const cropData = cropDataset[input.crop.toLowerCase()];
  if (!cropData) {
    return {
      diagnosis: 'Unable to identify specific disease without AI analysis.',
      recommendations: 'Consult a local agricultural expert. Maintain proper irrigation and nutrient balance.'
    };
  }

  return {
    diagnosis: `Possible nutrient deficiency or environmental stress for ${input.crop}.`,
    recommendations: `Ensure optimal conditions: pH ${cropData.ph.toFixed(1)}, temperature ${cropData.temperature.toFixed(1)}°C, humidity ${cropData.humidity.toFixed(1)}%. Apply balanced NPK (${Math.round(cropData.N)}-${Math.round(cropData.P)}-${Math.round(cropData.K)}) fertilizer. Improve drainage and monitor for pests.`
  };
}
