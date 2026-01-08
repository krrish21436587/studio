'use server';

import { z } from 'zod';
import { extractBackstoryClaims } from '@/ai/flows/extract-backstory-claims';
import { scoreClaimCompatibility } from '@/ai/flows/score-claim-compatibility';
import { generateEvidenceRationale } from '@/ai/flows/generate-evidence-rationale';
import type { AnalysisState, AnalysisResult, ClaimAnalysis, Claim } from '@/lib/types';

const schema = z.object({
  novel: z.instanceof(File),
  backstory: z.instanceof(File),
});

function getRelevantPassages(text: string, count: number): string[] {
  // This is a simplified simulation of the complex retrieval logic described in the user request.
  // A production system would use embeddings and a vector store.
  return text.split(/\n\n+/).filter(p => p.trim().length > 10).slice(0, count);
}

export async function runAnalysis(
  prevState: AnalysisState,
  formData: FormData
): Promise<AnalysisState> {
  try {
    const validatedFields = schema.safeParse({
      novel: formData.get('novel'),
      backstory: formData.get('backstory'),
    });

    if (!validatedFields.success) {
      return { result: null, error: 'Invalid input. Please provide both files.' };
    }
    
    const { novel: novelFile, backstory: backstoryFile } = validatedFields.data;

    if (novelFile.size === 0 || backstoryFile.size === 0) {
        return { result: null, error: 'Files cannot be empty. Please upload valid .txt files.' };
    }

    const novelText = await novelFile.text();
    const backstoryText = await backstoryFile.text();

    const claimResult = await extractBackstoryClaims({ backstoryText });
    if (!claimResult || !claimResult.claims || claimResult.claims.length === 0) {
      return { result: null, error: 'Could not extract any claims from the backstory.' };
    }
    const claims: Claim[] = claimResult.claims;

    const claimAnalyses: ClaimAnalysis[] = [];
    let contradictionFound = false;
    const allRelevantPassages: string[] = [];

    for (const claim of claims) {
      const relevantPassages = getRelevantPassages(novelText, 5);
      allRelevantPassages.push(...relevantPassages);

      const scoreResult = await scoreClaimCompatibility({
        claim: claim.text,
        passages: relevantPassages,
      });

      if (scoreResult.contradictionDetected) {
        contradictionFound = true;
      }

      claimAnalyses.push({
        claim,
        ...scoreResult,
        relevantPassages,
      });
    }

    const prediction = contradictionFound ? 0 : 1;

    const { rationale: overallRationale } = await generateEvidenceRationale({
      novelText,
      backstoryText,
      claims: claims.map(c => c.text),
      relevantPassages: [...new Set(allRelevantPassages)], // Use unique passages
    });

    const storyId = novelFile.name.replace('.txt', '').replace(/[^a-zA-Z0-9_-]/g, '');

    const finalResult: AnalysisResult = {
      prediction,
      overallRationale,
      claimAnalyses,
      storyId,
    };
    
    return { result: finalResult, error: null };

  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : 'An unexpected error occurred.';
    return { result: null, error: `Analysis failed: ${errorMessage}` };
  }
}
