import { config } from 'dotenv';
config();

import '@/ai/flows/suggest-department-for-issue.ts';
import '@/ai/flows/suggest-issue-type-from-image.ts';
import '@/ai/flows/detect-duplicate-issues.ts';
import '@/ai/flows/predict-issue-severity.ts';