import { config } from 'dotenv';
config();

import '@/ai/flows/score-claim-compatibility.ts';
import '@/ai/flows/extract-backstory-claims.ts';
import '@/ai/flows/generate-evidence-rationale.ts';