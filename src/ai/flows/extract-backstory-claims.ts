'use server';

/**
 * @fileOverview This file defines a Genkit flow for extracting structured claims from a backstory text.
 *
 * It includes the `extractBackstoryClaims` function, along with the input and output schemas.
 * The flow uses an LLM to parse the backstory into claims related to early events, beliefs, motivations, and assumptions.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractBackstoryClaimsInputSchema = z.object({
  backstoryText: z
    .string()
    .describe('The backstory text to extract claims from.'),
});

export type ExtractBackstoryClaimsInput = z.infer<
  typeof ExtractBackstoryClaimsInputSchema
>;

const ExtractBackstoryClaimsOutputSchema = z.object({
  claims: z.array(
    z.object({
      type: z.string().describe('The type of claim (early event, belief, motivation, assumption).'),
      text: z.string().describe('The text of the claim.'),
    })
  ).describe('A list of structured claims extracted from the backstory.'),
});

export type ExtractBackstoryClaimsOutput = z.infer<
  typeof ExtractBackstoryClaimsOutputSchema
>;

export async function extractBackstoryClaims(
  input: ExtractBackstoryClaimsInput
): Promise<ExtractBackstoryClaimsOutput> {
  return extractBackstoryClaimsFlow(input);
}

const extractBackstoryClaimsPrompt = ai.definePrompt({
  name: 'extractBackstoryClaimsPrompt',
  input: {schema: ExtractBackstoryClaimsInputSchema},
  output: {schema: ExtractBackstoryClaimsOutputSchema},
  prompt: `You are an expert narrative analyst.
Your task is to extract structured claims from the following backstory text.
The claims should be related to early events, beliefs, motivations, and assumptions of the main character.

Backstory Text:
{{backstoryText}}

Format your output as a JSON array of objects, where each object has a "type" field (early event, belief, motivation, or assumption) and a "text" field containing the claim.
`,
});

const extractBackstoryClaimsFlow = ai.defineFlow(
  {
    name: 'extractBackstoryClaimsFlow',
    inputSchema: ExtractBackstoryClaimsInputSchema,
    outputSchema: ExtractBackstoryClaimsOutputSchema,
  },
  async input => {
    const {output} = await extractBackstoryClaimsPrompt(input);
    return output!;
  }
);
