'use server';

/**
 * @fileOverview This flow suggests crops based on the farmer's location and soil type using generative AI.
 *
 * - suggestCrops - A function that suggests suitable crops.
 * - SuggestCropsInput - The input type for the suggestCrops function.
 * - SuggestCropsOutput - The return type for the suggestCrops function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestCropsInputSchema = z.object({
  location: z
    .string()
    .describe('The geographical location of the farm, e.g., city, state.'),
  soilType: z.string().describe('The type of soil available on the farm.'),
});
export type SuggestCropsInput = z.infer<typeof SuggestCropsInputSchema>;

const SuggestCropsOutputSchema = z.object({
  suggestedCrops: z
    .string()
    .describe(
      'A comma-separated list of crops suitable for the given location and soil type.'
    ),
  reasoning: z
    .string()
    .describe(
      'The reasoning behind the crop suggestions, explaining why these crops are suitable.'
    ),
});
export type SuggestCropsOutput = z.infer<typeof SuggestCropsOutputSchema>;

export async function suggestCrops(input: SuggestCropsInput): Promise<SuggestCropsOutput> {
  return suggestCropsFlow(input);
}

const suggestCropsPrompt = ai.definePrompt({
  name: 'suggestCropsPrompt',
  input: {schema: SuggestCropsInputSchema},
  output: {schema: SuggestCropsOutputSchema},
  prompt: `You are an expert agricultural advisor. A farmer is asking for advice on what crops to plant.

  Based on the farmer's location and soil type, suggest a list of suitable crops and explain your reasoning.

  Location: {{{location}}}
  Soil Type: {{{soilType}}}

  Please provide the suggestions as a comma-separated list, and explain the reasoning behind each suggestion.
  `,
});

const suggestCropsFlow = ai.defineFlow(
  {
    name: 'suggestCropsFlow',
    inputSchema: SuggestCropsInputSchema,
    outputSchema: SuggestCropsOutputSchema,
  },
  async input => {
    const {output} = await suggestCropsPrompt(input);
    return output!;
  }
);
