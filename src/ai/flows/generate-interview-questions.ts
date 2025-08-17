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
    .describe('The text extracted from the user\u2019s resume.'),
  roleType: z.string().describe('The type of role the user is interviewing for.'),
  companyFocus: z.string().describe('The focus of the company.'),
  skillAreas: z.string().describe('The skill areas to focus on during the interview.'),
});
export type GenerateInterviewQuestionsInput = z.infer<typeof GenerateInterviewQuestionsInputSchema>;

const GenerateInterviewQuestionsOutputSchema = z.object({
  interviewQuestions: z
    .string()
    .describe('A list of interview questions tailored to the user\u2019s resume and interview configurations.'),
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
  prompt: `You are an expert interview question generator for product management roles. Generate interview questions based on the user's resume and interview configurations.

Resume Text: {{{resumeText}}}
Role Type: {{{roleType}}}
Company Focus: {{{companyFocus}}}
Skill Areas: {{{skillAreas}}}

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
    return output!;
  }
);
