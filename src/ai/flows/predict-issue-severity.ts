'use server';

/**
 * @fileOverview An AI agent that predicts the severity of a reported issue based on its description and image.
 *
 * - predictIssueSeverity - A function that handles the issue severity prediction process.
 * - PredictIssueSeverityInput - The input type for the predictIssueSeverity function.
 * - PredictIssueSeverityOutput - The return type for the predictIssueSeverity function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictIssueSeverityInputSchema = z.object({
  photoDataUri: z
    .string()
    .optional()
    .describe(
      "A photo of the issue, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  description: z.string().describe('The description of the issue.'),
});
export type PredictIssueSeverityInput = z.infer<typeof PredictIssueSeverityInputSchema>;

const PredictIssueSeverityOutputSchema = z.object({
  severity: z
    .enum(['high', 'medium', 'low'])
    .describe('The predicted severity of the issue (high, medium, or low).'),
  reason: z
    .string()
    .describe('The reasoning behind the predicted severity of the issue.'),
});
export type PredictIssueSeverityOutput = z.infer<typeof PredictIssueSeverityOutputSchema>;

export async function predictIssueSeverity(
  input: PredictIssueSeverityInput
): Promise<PredictIssueSeverityOutput> {
  return predictIssueSeverityFlow(input);
}

const prompt = ai.definePrompt({
  name: 'predictIssueSeverityPrompt',
  input: {schema: PredictIssueSeverityInputSchema},
  output: {schema: PredictIssueSeverityOutputSchema},
  prompt: `You are an AI assistant that predicts the severity of a reported civic issue based on the provided image and description.

  Analyze the following information to determine the issue's severity (high, medium, or low) and provide a brief explanation for your assessment. Think step by step and explain your reasoning before the final answer.

  Description: {{{description}}}
  {{#if photoDataUri}}Image: {{media url=photoDataUri}}{{/if}}

  Output:
  {
    "severity": "<high/medium/low>",
    "reason": "<reasoning for the severity level>"
  }`,
});

const predictIssueSeverityFlow = ai.defineFlow(
  {
    name: 'predictIssueSeverityFlow',
    inputSchema: PredictIssueSeverityInputSchema,
    outputSchema: PredictIssueSeverityOutputSchema,
  },
  async input => {
    try {
      const {output} = await prompt(input);
      return output!;
    } catch (error) {
      console.error("predictIssueSeverityFlow failed:", error);
      return {
        severity: 'medium',
        reason: 'AI prediction service temporarily unavailable. Defaulted to medium.',
      };
    }
  }
);
