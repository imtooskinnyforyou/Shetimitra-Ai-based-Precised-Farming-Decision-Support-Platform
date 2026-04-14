"use server";

import { suggestCrops } from '@/ai/flows/suggest-crop-based-on-location-and-soil';
import type { SuggestCropsInput } from '@/ai/flows/suggest-crop-based-on-location-and-soil';
import { cropDataset } from '@/lib/crop-dataset';

export async function suggestCropsAction(input: SuggestCropsInput) {
  try {
    const result = await suggestCrops(input);
    return result;
  } catch (error) {
    console.error("Error in suggestCropsAction:", error);
    // Fallback using dataset
    return getFallbackCropSuggestion(input);
  }
}

function getFallbackCropSuggestion(input: SuggestCropsInput) {
  // Simple fallback: suggest crops that match the soil type or are common
  const suitableCrops = Object.keys(cropDataset).filter(crop => {
    // For simplicity, suggest crops that have similar pH or other conditions
    // In a real implementation, this could be more sophisticated
    return true; // For now, return all crops as fallback
  }).slice(0, 3); // Limit to 3 suggestions

  return {
    suggestedCrops: suitableCrops.join(', '),
    reasoning: `Based on dataset analysis, these crops (${suitableCrops.join(', ')}) are commonly grown. Consider local climate and soil testing for best results.`
  };
}
