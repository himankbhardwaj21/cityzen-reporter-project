'use server';

/**
 * @fileOverview This file defines a Genkit flow to suggest the most appropriate department for a reported civic issue.
 *
 * - suggestDepartmentForIssue - A function that takes issue details and returns a suggested department.
 * - SuggestDepartmentInput - The input type for the suggestDepartmentForIssue function.
 * - SuggestDepartmentOutput - The return type for the suggestDepartmentForIssue function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestDepartmentInputSchema = z.object({
  issueDescription: z
    .string()
    .describe('A detailed description of the reported civic issue.'),
});
export type SuggestDepartmentInput = z.infer<typeof SuggestDepartmentInputSchema>;

const SuggestDepartmentOutputSchema = z.object({
  suggestedDepartment: z
    .string()
    .describe(
      'The name of the department that is most appropriate to resolve the issue.'
    ),
  confidence: z
    .number()
    .describe(
      'A value between 0 and 1 indicating the confidence level of the suggestion.'
    )
    .optional(),
});
export type SuggestDepartmentOutput = z.infer<typeof SuggestDepartmentOutputSchema>;

export async function suggestDepartmentForIssue(
  input: SuggestDepartmentInput
): Promise<SuggestDepartmentOutput> {
  return suggestDepartmentForIssueFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestDepartmentPrompt',
  input: {schema: SuggestDepartmentInputSchema},
  output: {schema: SuggestDepartmentOutputSchema},
  prompt: `Given the following description of a civic issue, suggest the most appropriate department to handle it. Also provide a confidence level of the suggestion between 0 and 1.

Issue Description: {{{issueDescription}}}

Please respond in JSON format.
`,
});

const suggestDepartmentForIssueFlow = ai.defineFlow(
  {
    name: 'suggestDepartmentForIssueFlow',
    inputSchema: SuggestDepartmentInputSchema,
    outputSchema: SuggestDepartmentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
