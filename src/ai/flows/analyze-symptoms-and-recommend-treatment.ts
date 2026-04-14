'use server';

/**
 * @fileOverview A flow for analyzing plant disease symptoms and recommending treatments.
 *
 * - analyzeSymptomsAndRecommendTreatment - A function that handles the plant symptom analysis and treatment recommendation process.
 * - AnalyzeSymptomsInput - The input type for the analyzeSymptomsAndRecommendTreatment function.
 * - AnalyzeSymptomsOutput - The return type for the analyzeSymptomsAndRecommendTreatment function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeSymptomsInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of the plant symptoms, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  description: z.string().describe('A description of the observed symptoms.'),
  crop: z.string().describe('The type of crop affected.'),
  location: z.string().describe('The geographical location of the farm.'),
});
export type AnalyzeSymptomsInput = z.infer<typeof AnalyzeSymptomsInputSchema>;

const AnalyzeSymptomsOutputSchema = z.object({
  diagnosis: z.string().describe('The likely diagnosis of the plant disease.'),
  recommendations: z
    .string()
    .describe('Treatment recommendations for the identified disease.'),
});
export type AnalyzeSymptomsOutput = z.infer<typeof AnalyzeSymptomsOutputSchema>;

export async function analyzeSymptomsAndRecommendTreatment(
  input: AnalyzeSymptomsInput
): Promise<AnalyzeSymptomsOutput> {
  return analyzeSymptomsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeSymptomsPrompt',
  input: {schema: AnalyzeSymptomsInputSchema},
  output: {schema: AnalyzeSymptomsOutputSchema},
  prompt: `You are an expert in plant pathology, providing diagnoses and treatment recommendations based on symptoms and crop information.

  Analyze the following information to determine the plant disease and suggest treatments.

  Crop: {{{crop}}}
  Location: {{{location}}}
  Symptoms Description: {{{description}}}
  Photo: {{media url=photoDataUri}}

  Provide a diagnosis and specific treatment recommendations.
  Format the output as a JSON object with 'diagnosis' and 'recommendations' fields.`,
});

const analyzeSymptomsFlow = ai.defineFlow(
  {
    name: 'analyzeSymptomsFlow',
    inputSchema: AnalyzeSymptomsInputSchema,
    outputSchema: AnalyzeSymptomsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
