'use server';
/**
 * @fileOverview An AI agent that suggests the issue type based on an image.
 *
 * - suggestIssueTypeFromImage - A function that handles the issue type suggestion process.
 * - SuggestIssueTypeFromImageInput - The input type for the suggestIssueTypeFromImage function.
 * - SuggestIssueTypeFromImageOutput - The return type for the suggestIssueTypeFromImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestIssueTypeFromImageInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of the issue, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type SuggestIssueTypeFromImageInput = z.infer<typeof SuggestIssueTypeFromImageInputSchema>;

const SuggestIssueTypeFromImageOutputSchema = z.object({
  suggestedIssueType: z
    .string()
    .describe('The AI suggested issue type based on the image.'),
});
export type SuggestIssueTypeFromImageOutput = z.infer<typeof SuggestIssueTypeFromImageOutputSchema>;

export async function suggestIssueTypeFromImage(
  input: SuggestIssueTypeFromImageInput
): Promise<SuggestIssueTypeFromImageOutput> {
  return suggestIssueTypeFromImageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestIssueTypeFromImagePrompt',
  input: {schema: SuggestIssueTypeFromImageInputSchema},
  output: {schema: SuggestIssueTypeFromImageOutputSchema},
  prompt: `You are an AI assistant that suggests the most likely issue type based on an image.

  Here are some possible issue types: pothole, garbage, streetlight failure, water leakage, gas leak, electric spark, road accident, fire hazard.

  Analyze the image and provide the most likely issue type.

  {{#if photoDataUri}}Image: {{media url=photoDataUri}}{{/if}}`,
});

const suggestIssueTypeFromImageFlow = ai.defineFlow(
  {
    name: 'suggestIssueTypeFromImageFlow',
    inputSchema: SuggestIssueTypeFromImageInputSchema,
    outputSchema: SuggestIssueTypeFromImageOutputSchema,
  },
  async input => {
    try {
      const {output} = await prompt(input);
      return output!;
    } catch (error) {
      console.error("suggestIssueTypeFromImageFlow failed:", error);
      return {
        suggestedIssueType: '', // Return empty string on failure
      };
    }
  }
);
