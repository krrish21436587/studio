'use server';

/**
 * @fileOverview Generates an evidence rationale for the narrative consistency check.
 *
 * - generateEvidenceRationale - A function that generates the evidence rationale.
 * - GenerateEvidenceRationaleInput - The input type for the generateEvidenceRationale function.
 * - GenerateEvidenceRationaleOutput - The return type for the generateEvidenceRationale function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateEvidenceRationaleInputSchema = z.object({
  novelText: z.string().describe('The full text of the novel.'),
  backstoryText: z.string().describe('The backstory of the character.'),
  claims: z.array(z.string()).describe('The extracted claims from the backstory.'),
  relevantPassages: z.array(z.string()).describe('The relevant passages retrieved from the novel for each claim.'),
});

export type GenerateEvidenceRationaleInput = z.infer<typeof GenerateEvidenceRationaleInputSchema>;

const GenerateEvidenceRationaleOutputSchema = z.object({
  rationale: z.string().describe('The generated evidence rationale.'),
});

export type GenerateEvidenceRationaleOutput = z.infer<typeof GenerateEvidenceRationaleOutputSchema>;

export async function generateEvidenceRationale(
  input: GenerateEvidenceRationaleInput
): Promise<GenerateEvidenceRationaleOutput> {
  return generateEvidenceRationaleFlow(input);
}

const generateEvidenceRationalePrompt = ai.definePrompt({
  name: 'generateEvidenceRationalePrompt',
  input: {schema: GenerateEvidenceRationaleInputSchema},
  output: {schema: GenerateEvidenceRationaleOutputSchema},
  prompt: `You are an expert narrative analyst tasked with generating an evidence rationale for the consistency between a novel and a character's backstory.\
\
  For each claim extracted from the backstory, you have a set of relevant passages retrieved from the novel.\
  Your task is to analyze each claim and its corresponding passages and explain whether each passage supports, contradicts, or constrains the claim.\
  Provide a clear and concise rationale, quoting the relevant passages and linking each quote to the specific backstory claim it addresses.\
  Explain how the passage affects the consistency between the claim and the novel's narrative. Ensure that each quote directly relates to the decision-making process.\
\
  Here's the novel text: {{{novelText}}}\
  Here's the backstory text: {{{backstoryText}}}\
  Here are the claims from the backstory:{{#each claims}} - {{{this}}}{{/each}}\
  Here are the relevant passages retrieved from the novel for each claim: {{#each relevantPassages}} - {{{this}}}{{/each}}\
\
  Generate the evidence rationale:
  `,
});

const generateEvidenceRationaleFlow = ai.defineFlow(
  {
    name: 'generateEvidenceRationaleFlow',
    inputSchema: GenerateEvidenceRationaleInputSchema,
    outputSchema: GenerateEvidenceRationaleOutputSchema,
  },
  async input => {
    const {output} = await generateEvidenceRationalePrompt(input);
    return output!;
  }
);
