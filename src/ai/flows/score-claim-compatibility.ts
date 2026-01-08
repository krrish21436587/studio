'use server';

/**
 * @fileOverview Scores the compatibility between a backstory claim and relevant novel passages.
 *
 * - scoreClaimCompatibility - Function to score the compatibility between a claim and passages.
 * - ScoreClaimCompatibilityInput - Input type for scoreClaimCompatibility.
 * - ScoreClaimCompatibilityOutput - Output type for scoreClaimCompatibility.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ScoreClaimCompatibilityInputSchema = z.object({
  claim: z.string().describe('A claim extracted from the backstory.'),
  passages: z.array(z.string()).describe('Relevant passages from the novel.'),
});
export type ScoreClaimCompatibilityInput = z.infer<typeof ScoreClaimCompatibilityInputSchema>;

const ScoreClaimCompatibilityOutputSchema = z.object({
  compatibilityScore: z
    .number()
    .describe(
      'A score indicating the compatibility between the claim and the passages. Higher score means more compatible.'
    ),
  contradictionDetected: z.boolean().describe('Whether a contradiction was detected.'),
  implausibilityDetected: z.boolean().describe('Whether an implausibility was detected.'),
  supportDetected: z.boolean().describe('Whether support for the claim was detected.'),
  rationale: z.string().describe('Explanation of the compatibility score and any detected issues.'),
});
export type ScoreClaimCompatibilityOutput = z.infer<typeof ScoreClaimCompatibilityOutputSchema>;

export async function scoreClaimCompatibility(
  input: ScoreClaimCompatibilityInput
): Promise<ScoreClaimCompatibilityOutput> {
  return scoreClaimCompatibilityFlow(input);
}

const scoreClaimCompatibilityPrompt = ai.definePrompt({
  name: 'scoreClaimCompatibilityPrompt',
  input: {schema: ScoreClaimCompatibilityInputSchema},
  output: {schema: ScoreClaimCompatibilityOutputSchema},
  prompt: `You are an expert narrative analyst tasked with determining the compatibility
between a backstory claim and passages from a novel.

Analyze the following backstory claim:

CLAIM: {{{claim}}}

Against these passages from the novel:

PASSAGES:
{{#each passages}}
- {{{this}}}
{{/each}}

Determine a compatibility score between 0 and 1, where 1 indicates perfect compatibility
and 0 indicates complete contradiction.  Also, determine if there is a contradiction, 
an implausibility, or if there is support in the passages for the claim.  Finally provide a rationale
for your determination. The rationale should be very short.

Output in JSON format:
{{json schema=ScoreClaimCompatibilityOutputSchema}}
`,
});

const scoreClaimCompatibilityFlow = ai.defineFlow(
  {
    name: 'scoreClaimCompatibilityFlow',
    inputSchema: ScoreClaimCompatibilityInputSchema,
    outputSchema: ScoreClaimCompatibilityOutputSchema,
  },
  async input => {
    const {output} = await scoreClaimCompatibilityPrompt(input);
    return output!;
  }
);
