'use server';

import { generateInterviewQuestions as generateInterviewQuestionsFlow } from '@/ai/flows/generate-interview-questions';
import type { GenerateInterviewQuestionsInput } from '@/ai/flows/generate-interview-questions';

export async function generateQuestions(input: GenerateInterviewQuestionsInput): Promise<string> {
  try {
    const output = await generateInterviewQuestionsFlow(input);
    return output.interviewQuestions;
  } catch (error) {
    console.error('Error generating interview questions:', error);
    throw new Error('Failed to generate interview questions. Please try again.');
  }
}
