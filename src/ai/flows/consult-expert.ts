'use server';

/**
 * @fileOverview AI flow for consulting with an agricultural expert.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ConsultExpertInputSchema = z.object({
  question: z.string().describe('The farmer\'s question or problem.'),
  expertType: z.enum(['agronomist', 'soil_scientist', 'pest_control', 'market_advisor']).describe('Type of expert to consult.'),
  context: z.string().optional().describe('Additional context like crop type, location, etc.'),
  conversationHistory: z.array(z.object({
    role: z.enum(['user', 'expert']),
    message: z.string(),
  })).optional().describe('Previous messages in the conversation.'),
});

export type ConsultExpertInput = z.infer<typeof ConsultExpertInputSchema>;

const ConsultExpertOutputSchema = z.object({
  response: z.string().describe('The expert\'s response.'),
  followUpQuestions: z.array(z.string()).describe('Suggested follow-up questions the farmer might want to ask.'),
  urgency: z.enum(['low', 'medium', 'high']).describe('Urgency level of the issue.'),
  actionRequired: z.string().describe('Immediate action the farmer should take if any.'),
});

export type ConsultExpertOutput = z.infer<typeof ConsultExpertOutputSchema>;

export async function consultExpert(input: ConsultExpertInput): Promise<ConsultExpertOutput> {
  return consultExpertFlow(input);
}

const expertPersonas: Record<string, string> = {
  agronomist: 'You are Dr. Suresh Patel, a senior agronomist with 20 years of experience in Indian agriculture, specializing in crop management and yield optimization.',
  soil_scientist: 'You are Dr. Meera Sharma, a soil scientist expert specializing in Indian soil types, soil health, and sustainable farming practices.',
  pest_control: 'You are Dr. Rajan Kumar, an integrated pest management (IPM) specialist with expertise in organic and chemical pest control for Indian crops.',
  market_advisor: 'You are Vikram Singh, an agricultural market advisor with deep knowledge of Indian commodity markets, MSP prices, and farm-to-market strategies.',
};

const prompt = ai.definePrompt({
  name: 'consultExpertPrompt',
  input: { schema: ConsultExpertInputSchema },
  output: { schema: ConsultExpertOutputSchema },
  prompt: `{{#if expertType}}{{lookup (object agronomist="You are Dr. Suresh Patel, a senior agronomist with 20 years of experience in Indian agriculture." soil_scientist="You are Dr. Meera Sharma, a soil scientist expert specializing in Indian soil health." pest_control="You are Dr. Rajan Kumar, an integrated pest management specialist." market_advisor="You are Vikram Singh, an agricultural market advisor.") expertType}}{{/if}}

You provide practical, actionable advice to Indian farmers. Be empathetic, use simple language, and give specific recommendations with Indian context (local crop names, Indian market prices in ₹, government schemes, etc.).

{{#if context}}Farmer's Context: {{{context}}}{{/if}}

{{#if conversationHistory}}
Previous conversation:
{{#each conversationHistory}}
{{this.role}}: {{this.message}}
{{/each}}
{{/if}}

Farmer's Question: {{{question}}}

Respond helpfully, suggest 2-3 follow-up questions they might have, rate the urgency of their issue, and specify any immediate action needed.`,
});

const consultExpertFlow = ai.defineFlow(
  {
    name: 'consultExpertFlow',
    inputSchema: ConsultExpertInputSchema,
    outputSchema: ConsultExpertOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
