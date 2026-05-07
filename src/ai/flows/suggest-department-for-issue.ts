'use server';

/**
 * @fileOverview This file defines a Genkit flow to suggest the most appropriate Indian government department for a reported civic issue.
 *
 * - suggestDepartmentForIssue - A function that takes issue details and returns a suggested department.
 * - SuggestDepartmentInput - The input type for the suggestDepartmentForIssue function.
 * - SuggestDepartmentOutput - The return type for the suggestDepartmentForIssue function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestDepartmentInputSchema = z.object({
  category: z.string().describe('The category of the reported civic issue.'),
  description: z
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
  prompt: `You are an expert civic triage officer for an Indian Smart City platform. 
  Given the category and description of a civic issue, suggest the most appropriate government department to handle it.
  
  Possible Indian Government Departments: 
  - Electricity Department (State Power Corp)
  - Water Supply & Sewerage Board (Jal Board)
  - Municipal Corporation (Sanitation & Waste Management)
  - Public Works Department (PWD - Roads & Bridges)
  - Police & Traffic Department
  - Fire & Emergency Services
  - Health & Family Welfare (Govt Hospitals/Clinics)
  - Education Department (Govt Schools/Institutions)
  - Revenue & Land Department
  - Transport Department (RTO)
  - Urban Development Authority (DA)
  - Agriculture & Farmers Welfare
  - Forest & Environment Department
  - Social Justice & Empowerment
  - Parks & Recreation (Municipal Garden Dept)

  Issue Category: {{{category}}}
  Issue Description: {{{description}}}

  Please respond in JSON format with the 'suggestedDepartment' and a 'confidence' score between 0 and 1. Think logically: if it is a road issue, it goes to PWD; if it is garbage, it goes to Municipal Corporation; if it is a wire/spark issue, it goes to Electricity Department.
`,
});

const suggestDepartmentForIssueFlow = ai.defineFlow(
  {
    name: 'suggestDepartmentForIssueFlow',
    inputSchema: SuggestDepartmentInputSchema,
    outputSchema: SuggestDepartmentOutputSchema,
  },
  async input => {
    try {
      const {output} = await prompt(input);
      return output!;
    } catch (error) {
      console.error("suggestDepartmentForIssueFlow failed:", error);
      return {
        suggestedDepartment: 'General Maintenance',
        confidence: 0,
      };
    }
  }
);
