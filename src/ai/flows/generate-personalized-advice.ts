'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating personalized advice for farmers based on weather data, sensor readings, and crop calendar information.
 *
 * - generatePersonalizedAdvice - A function that generates personalized advice for farmers.
 * - GeneratePersonalizedAdviceInput - The input type for the generatePersonalizedAdvice function.
 * - GeneratePersonalizedAdviceOutput - The return type for the generatePersonalizedAdvice function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePersonalizedAdviceInputSchema = z.object({
  farmerId: z.string().describe('The ID of the farmer.'),
  crop: z.string().describe('The crop being grown.'),
  soilMoisture: z.number().describe('The soil moisture level (percentage).'),
  weatherForecast: z.string().describe('The weather forecast for the next 7 days.'),
  cropCalendar: z.string().describe('The crop calendar information for the specific crop.'),
});

export type GeneratePersonalizedAdviceInput = z.infer<
  typeof GeneratePersonalizedAdviceInputSchema
>;

const GeneratePersonalizedAdviceOutputSchema = z.object({
  advice: z.string().describe('Personalized advice for the farmer.'),
});

export type GeneratePersonalizedAdviceOutput = z.infer<
  typeof GeneratePersonalizedAdviceOutputSchema
>;

export async function generatePersonalizedAdvice(
  input: GeneratePersonalizedAdviceInput
): Promise<GeneratePersonalizedAdviceOutput> {
  return generatePersonalizedAdviceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePersonalizedAdvicePrompt',
  input: {schema: GeneratePersonalizedAdviceInputSchema},
  output: {schema: GeneratePersonalizedAdviceOutputSchema},
  prompt: `You are an AI assistant providing personalized agricultural advice to farmers.
  Based on the following information, generate advice for the farmer:

  Farmer ID: {{{farmerId}}}
  Crop: {{{crop}}}
  Soil Moisture: {{{soilMoisture}}}%
  Weather Forecast: {{{weatherForecast}}}
  Crop Calendar: {{{cropCalendar}}}

  Provide specific and actionable recommendations to improve crop yield and resource efficiency.
`,
});

const generatePersonalizedAdviceFlow = ai.defineFlow(
  {
    name: 'generatePersonalizedAdviceFlow',
    inputSchema: GeneratePersonalizedAdviceInputSchema,
    outputSchema: GeneratePersonalizedAdviceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
