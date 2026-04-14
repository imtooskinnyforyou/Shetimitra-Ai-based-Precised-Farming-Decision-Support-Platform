'use server';

import { recommendFertilizer } from '@/ai/flows/recommend-fertilizer';
import type { RecommendFertilizerInput } from '@/ai/flows/recommend-fertilizer';
import { cropDataset } from '@/lib/crop-dataset';

export async function recommendFertilizerAction(input: RecommendFertilizerInput) {
  try {
    const result = await recommendFertilizer(input);
    return result;
  } catch (error) {
    console.error('Error in recommendFertilizerAction:', error);
    // Fallback using dataset
    return getFallbackFertilizerRecommendation(input);
  }
}

function getFallbackFertilizerRecommendation(input: RecommendFertilizerInput) {
  const cropData = cropDataset[input.crop.toLowerCase()];
  if (!cropData) {
    return {
      primaryRecommendation: `No specific data available for ${input.crop}. Consider consulting a local agricultural expert.`,
      applicationSchedule: 'Apply fertilizers based on general crop requirements.',
      dosagePerAcre: 'Consult local extension services for dosage.',
      alternativeOptions: 'Use balanced NPK fertilizers or organic manures.',
      precautions: 'Test soil before application.',
      estimatedCost: 'Varies by location and fertilizer type.'
    };
  }

  const n = Math.round(cropData.N);
  const p = Math.round(cropData.P);
  const k = Math.round(cropData.K);

  return {
    primaryRecommendation: `Based on dataset averages, apply ${n}-${p}-${k} NPK fertilizer for ${input.crop}. Adjust based on soil test results.`,
    applicationSchedule: `Apply in split doses: 50% at sowing/transplanting, 25% at vegetative stage, 25% at reproductive stage.`,
    dosagePerAcre: `${n} kg Nitrogen, ${p} kg Phosphorus (P2O5), ${k} kg Potassium (K2O) per acre.`,
    alternativeOptions: `Organic options: Use compost or vermicompost. Chemical alternatives: DAP for P, MOP for K, Urea for N.`,
    precautions: `Test soil pH (${cropData.ph.toFixed(1)} optimal) and nutrient levels. Avoid over-application to prevent environmental damage.`,
    estimatedCost: `₹${Math.round((n * 25 + p * 35 + k * 20) * input.landArea)} approximately (varies by location).`
  };
}
