import { z } from 'zod';

export const analyzeRequestSchema = z.object({
  jobDescription: z.string()
    .min(50, 'Job description must be at least 50 characters.')
    .max(10000, 'Job description is too long. Max 10000 characters.')
});

export type AnalyzeRequest = z.infer<typeof analyzeRequestSchema>;
