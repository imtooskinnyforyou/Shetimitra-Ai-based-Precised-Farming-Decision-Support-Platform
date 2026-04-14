'use server';

/**
 * @fileOverview AI flow to recommend fertilizers based on crop, soil type, and growth stage.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const RecommendFertilizerInputSchema = z.object({
  crop: z.string().describe('The crop being grown.'),
  soilType: z.string().describe('Type of soil (e.g., Alluvial, Black, Red).'),
  growthStage: z.string().describe('Current growth stage of the crop (e.g., seedling, vegetative, flowering, fruiting).'),
  landArea: z.number().describe('Land area in acres.'),
  lastFertilizerUsed: z.string().optional().describe('Last fertilizer applied, if any.'),
  symptoms: z.string().optional().describe('Any visible deficiency symptoms observed.'),
});

export type RecommendFertilizerInput = z.infer<typeof RecommendFertilizerInputSchema>;

const RecommendFertilizerOutputSchema = z.object({
  primaryRecommendation: z.string().describe('The main fertilizer recommendation.'),
  applicationSchedule: z.string().describe('When and how to apply the fertilizer.'),
  dosagePerAcre: z.string().describe('Recommended dosage per acre.'),
  alternativeOptions: z.string().describe('Alternative fertilizer options.'),
  precautions: z.string().describe('Safety and application precautions.'),
  estimatedCost: z.string().describe('Estimated cost range in INR.'),
});

export type RecommendFertilizerOutput = z.infer<typeof RecommendFertilizerOutputSchema>;

export async function recommendFertilizer(input: RecommendFertilizerInput): Promise<RecommendFertilizerOutput> {
  return recommendFertilizerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recommendFertilizerPrompt',
  input: { schema: RecommendFertilizerInputSchema },
  output: { schema: RecommendFertilizerOutputSchema },
  prompt: `You are an expert agronomist and soil scientist in India. Provide fertilizer recommendations for the farmer.

Crop: {{{crop}}}
Soil Type: {{{soilType}}}
Growth Stage: {{{growthStage}}}
Land Area: {{{landArea}}} acres
{{#if lastFertilizerUsed}}Last Fertilizer Used: {{{lastFertilizerUsed}}}{{/if}}
{{#if symptoms}}Observed Symptoms: {{{symptoms}}}{{/if}}

Provide practical, India-specific fertilizer recommendations. Include NPK ratios, organic options, and government schemes like PM-KISAN or soil health card recommendations if relevant. Give dosage per acre and total for their land area. Estimate cost in INR (₹).`,
});

const recommendFertilizerFlow = ai.defineFlow(
  {
    name: 'recommendFertilizerFlow',
    inputSchema: RecommendFertilizerInputSchema,
    outputSchema: RecommendFertilizerOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
