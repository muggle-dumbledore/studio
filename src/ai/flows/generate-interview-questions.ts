
'use server';

/**
 * @fileOverview A flow to generate interview questions based on a user's resume and interview configurations.
 *
 * - generateInterviewQuestions - A function that generates interview questions.
 * - GenerateInterviewQuestionsInput - The input type for the generateInterviewQuestions function.
 * - GenerateInterviewQuestionsOutput - The return type for the generateInterviewQuestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateInterviewQuestionsInputSchema = z.object({
  resumeText: z
    .string()
    .describe('The text extracted from the user’s resume. Can be empty.'),
  roleType: z.string().describe('The type of role the user is interviewing for.'),
  companyFocus: z.string().describe('The focus of the company.'),
  skillAreas: z.string().describe('The skill areas to focus on during the interview.'),
});
export type GenerateInterviewQuestionsInput = z.infer<typeof GenerateInterviewQuestionsInputSchema>;

const GenerateInterviewQuestionsOutputSchema = z.object({
  interviewQuestions: z
    .string()
    .describe('A list of interview questions tailored to the user’s resume and interview configurations.'),
});
export type GenerateInterviewQuestionsOutput = z.infer<typeof GenerateInterviewQuestionsOutputSchema>;

export async function generateInterviewQuestions(
  input: GenerateInterviewQuestionsInput
): Promise<GenerateInterviewQuestionsOutput> {
  return generateInterviewQuestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateInterviewQuestionsPrompt',
  input: {schema: GenerateInterviewQuestionsInputSchema},
  output: {schema: GenerateInterviewQuestionsOutputSchema},
  prompt: `You are an expert interview question generator for product management roles. 
  
  Your task is to generate a list of 5-7 insightful interview questions based on the provided criteria.
  
  The user is interviewing for the following role:
  - Role Type: {{{roleType}}}
  - Company Focus: {{{companyFocus}}}
  - Key Skill Areas: {{{skillAreas}}}

  {{#if resumeText}}
  The user has provided the following resume. Use it to tailor the questions to their specific experience and background. Make the questions highly contextual.
  Resume Text: {{{resumeText}}}
  {{else}}
  The user has not provided a resume. Generate more general questions based on the role, company, and skill areas.
  {{/if}}

  Please provide the generated questions as a single string, with each question on a new line.
  
  Here are some interview questions:
`,
});

const generateInterviewQuestionsFlow = ai.defineFlow(
  {
    name: 'generateInterviewQuestionsFlow',
    inputSchema: GenerateInterviewQuestionsInputSchema,
    outputSchema: GenerateInterviewQuestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error("The AI model failed to return an output.");
    }
    return output;
  }
);

    