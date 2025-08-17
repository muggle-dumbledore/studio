
'use server';

/**
 * @fileOverview A flow to generate a conversational response for a general, non-personalized interview.
 *
 * - generateGhostResponse - A function that generates a conversational AI response.
 * - Message - The type for a single message in the conversation history.
 * - GenerateGhostResponseOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const MessageSchema = z.object({
    author: z.enum(['user', 'ai']),
    text: z.string(),
    timestamp: z.string().describe('The ISO 8601 timestamp of the message.'),
});
export type Message = z.infer<typeof MessageSchema>;

const GenerateGhostResponseInputSchema = z.array(MessageSchema);
export type GenerateGhostResponseInput = z.infer<typeof GenerateGhostResponseInputSchema>;


const GenerateGhostResponseOutputSchema = z.object({
  response: z.string().describe('The AI interviewer\'s next response or question.'),
});
export type GenerateGhostResponseOutput = z.infer<typeof GenerateGhostResponseOutputSchema>;


export async function generateGhostResponse(
  input: { author: 'user' | 'ai'; text: string; timestamp: Date; }[]
): Promise<GenerateGhostResponseOutput> {
  const serializedInput = input.map(m => ({ ...m, timestamp: m.timestamp.toISOString() }));
  return generateGhostResponseFlow(serializedInput);
}


const prompt = ai.definePrompt({
    name: 'generateGhostResponsePrompt',
    input: { schema: GenerateGhostResponseInputSchema },
    output: { schema: GenerateGhostResponseOutputSchema },
    prompt: `You are an expert AI interviewer for Product Management roles. You are conducting a general PM interview. You are helpful, insightful, and conversational.

    Here is the conversation history so far:
    {{#each .}}
    - {{author}}: {{text}}
    {{/each}}

    Your task is to provide the next response in the conversation. 
    - If the user has just answered a question, acknowledge their answer briefly and then ask the next logical question.
    - Keep the conversation flowing naturally.
    - Ask a mix of questions covering product sense, execution, strategy, and behavioral aspects.
    - Do not provide any context about a resume or specific company, as you do not have that information.
    - Keep your responses concise and focused on the next question.
    - After 5-7 questions, start to wrap up the interview.
    `
});


const generateGhostResponseFlow = ai.defineFlow(
  {
    name: 'generateGhostResponseFlow',
    inputSchema: GenerateGhostResponseInputSchema,
    outputSchema: GenerateGhostResponseOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error("The AI model failed to return an output.");
    }
    return output;
  }
);
