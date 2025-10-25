
'use server';

/**
 * @fileOverview Provides a conversational interface for the ZENIX AI assistant.
 *
 * - zenixChat - A function that takes a user query and returns a text-based response.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ZenixChatInputSchema = z.string();
const ZenixChatOutputSchema = z.string();

export async function zenixChat(input: string): Promise<string> {
  return zenixChatFlow(input);
}

const prompt = ai.definePrompt({
  name: 'zenixChatPrompt',
  input: { schema: ZenixChatInputSchema },
  output: { schema: ZenixChatOutputSchema },
  prompt: `You are ZENIX, a helpful AI assistant for the MatchUp sports app.
  Your goal is to have a friendly, conversational chat with the user and help them with their requests.

  Keep your responses concise and helpful.

  User query: {{{prompt}}}
  `,
});

const zenixChatFlow = ai.defineFlow(
  {
    name: 'zenixChatFlow',
    inputSchema: ZenixChatInputSchema,
    outputSchema: ZenixChatOutputSchema,
  },
  async (query) => {
    // We pass the raw string query as the `prompt` field in the object.
    const { output } = await prompt(query);
    return output!;
  }
);
