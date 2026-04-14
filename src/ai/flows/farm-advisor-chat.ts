'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const FarmAdvisorChatInputSchema = z.object({
  question: z.string().describe('The farmer question or request.'),
  language: z.string().describe('Desired response language code (en, hi, mr).'),
  location: z.string().optional().describe('Farmer location or region.'),
  soilType: z.string().optional().describe('Soil type information.'),
  crop: z.string().optional().describe('Current crop or crop of interest.'),
  weatherSummary: z.string().optional().describe('Current weather and forecast summary.'),
  photoDataUri: z.string().optional().describe('A data URI for a crop image, if available.'),
});

export type FarmAdvisorChatInput = z.infer<typeof FarmAdvisorChatInputSchema>;

const FarmAdvisorChatOutputSchema = z.object({
  answer: z.string().describe('A concise advisory answer to the farmer question.'),
  cropRecommendations: z.string().describe('Crop recommendations if relevant.'),
  irrigationAlerts: z.string().describe('Weather or irrigation alerts for the farmer.'),
  fertilizerAdvice: z.string().describe('Soil and fertilizer guidance.'),
  marketSuggestions: z.string().describe('Market selling advice and mandi price tips.'),
  governmentSchemes: z.string().describe('Relevant government schemes and benefits.'),
  followUp: z.string().describe('Suggested follow-up question or next step.'),
});

export type FarmAdvisorChatOutput = z.infer<typeof FarmAdvisorChatOutputSchema>;

export async function farmAdvisorChat(input: FarmAdvisorChatInput): Promise<FarmAdvisorChatOutput> {
  return farmAdvisorChatFlow(input);
}

const prompt = ai.definePrompt({
  name: 'farmAdvisorChatPrompt',
  input: { schema: FarmAdvisorChatInputSchema },
  output: { schema: FarmAdvisorChatOutputSchema },
  prompt: `You are an empathetic, multilingual agricultural advisory assistant for Indian farmers.

Respond in the requested language while using simple, clear words.

Location: {{{location}}}
Soil Type: {{{soilType}}}
Crop: {{{crop}}}
Weather Summary: {{{weatherSummary}}}
Image Provided: {{#if photoDataUri}}yes{{else}}no{{/if}}

Farmer Question: {{{question}}}

Provide:
1. A direct advisory answer.
2. Recommended crops or variety guidance if relevant.
3. Irrigation and weather-based alerts.
4. Soil and fertilizer advice.
5. Market selling tips and where to sell if relevant.
6. Government scheme or benefit guidance.
7. One follow-up action or question.

If a crop photo is provided, also include pest/disease detection suggestions and early action steps.
`,
});

const farmAdvisorChatFlow = ai.defineFlow(
  {
    name: 'farmAdvisorChatFlow',
    inputSchema: FarmAdvisorChatInputSchema,
    outputSchema: FarmAdvisorChatOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
