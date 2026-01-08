export type Claim = {
  type: string;
  text: string;
};

export type ClaimAnalysis = {
  claim: Claim;
  compatibilityScore: number;
  contradictionDetected: boolean;
  implausibilityDetected: boolean;
  supportDetected: boolean;
  rationale: string;
  relevantPassages: string[];
};

export type AnalysisResult = {
  prediction: 0 | 1;
  overallRationale: string;
  claimAnalyses: ClaimAnalysis[];
  storyId: string;
};

export type AnalysisState = {
  result: AnalysisResult | null;
  error?: string | null;
}
