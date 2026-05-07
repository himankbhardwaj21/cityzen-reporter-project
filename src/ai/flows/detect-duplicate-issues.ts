'use server';

/**
 * @fileOverview This file defines a Genkit flow for detecting duplicate issue reports.
 *
 * The flow uses AI to compare new issue reports with existing ones, identifying potential duplicates
 * based on image content and textual description.
 *
 * @fileOverview
 * - detectDuplicateIssues - A function that detects duplicate issues.
 * - DetectDuplicateIssuesInput - The input type for the detectDuplicateIssues function.
 * - DetectDuplicateIssuesOutput - The return type for the detectDuplicateIssues function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectDuplicateIssuesInputSchema = z.object({
  newIssuePhotoDataUri: z
    .string()
    .describe(
      "A photo of the new issue, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  newIssueDescription: z.string().describe('The description of the new issue.'),
  existingIssuePhotoDataUri: z
    .string()
    .describe(
      "A photo of an existing issue, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  existingIssueDescription: z.string().describe('The description of the existing issue.'),
});
export type DetectDuplicateIssuesInput = z.infer<typeof DetectDuplicateIssuesInputSchema>;

const DetectDuplicateIssuesOutputSchema = z.object({
  isDuplicate: z
    .boolean()
    .describe('Whether the new issue is a duplicate of the existing issue.'),
  confidenceScore: z
    .number()
    .describe('A score (0-1) indicating the confidence level of the duplicate detection.'),
  reason: z
    .string()
    .optional()
    .describe('The reason for considering the issue as duplicate or not.'),
});
export type DetectDuplicateIssuesOutput = z.infer<typeof DetectDuplicateIssuesOutputSchema>;

export async function detectDuplicateIssues(input: DetectDuplicateIssuesInput): Promise<DetectDuplicateIssuesOutput> {
  return detectDuplicateIssuesFlow(input);
}

const detectDuplicateIssuesPrompt = ai.definePrompt({
  name: 'detectDuplicateIssuesPrompt',
  input: {schema: DetectDuplicateIssuesInputSchema},
  output: {schema: DetectDuplicateIssuesOutputSchema},
  prompt: `You are an AI assistant that specializes in detecting duplicate civic issue reports.

You will be given two issue reports, a new issue and an existing issue, each with a photo and a description.
Your task is to determine if the new issue is a duplicate of the existing issue.

Consider both the visual similarity of the photos and the semantic similarity of the descriptions.

New Issue Photo: {{media url=newIssuePhotoDataUri}}
New Issue Description: {{{newIssueDescription}}}

Existing Issue Photo: {{media url=existingIssuePhotoDataUri}}
Existing Issue Description: {{{existingIssueDescription}}}

Based on this information, determine if the new issue is a duplicate of the existing issue.
Return a JSON object indicating whether the issues are duplicates, your confidence level and the reason for the decision.
`,
});

const detectDuplicateIssuesFlow = ai.defineFlow(
  {
    name: 'detectDuplicateIssuesFlow',
    inputSchema: DetectDuplicateIssuesInputSchema,
    outputSchema: DetectDuplicateIssuesOutputSchema,
  },
  async input => {
    try {
      const {output} = await detectDuplicateIssuesPrompt(input);
      return output!;
    } catch (error) {
      console.error("detectDuplicateIssuesFlow failed:", error);
      return {
        isDuplicate: false,
        confidenceScore: 0,
        reason: 'Duplicate detection temporarily unavailable due to high demand.',
      };
    }
  }
);
