
'use server';

/**
 * @fileOverview Provides a conversational interface for the ZENIX AI assistant.
 *
 * - zenixChat - A function that takes a user query and returns a text-based response.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { findMatchesTool } from '../tools/match-finder';
import { format } from 'date-fns';

const ZenixChatInputSchema = z.string();
const ZenixChatOutputSchema = z.string();

export async function zenixChat(input: string): Promise<string> {
  return zenixChatFlow(input);
}

const prompt = ai.definePrompt({
  name: 'zenixChatPrompt',
  input: { schema: ZenixChatInputSchema },
  output: { schema: ZenixChatOutputSchema },
  tools: [findMatchesTool],
  prompt: `You are ZENIX, a helpful and friendly AI assistant for the MatchUp sports app.
  Your goal is to have a conversational chat with the user and help them with their requests.

  When a user asks you to find matches, you MUST use the 'findMatches' tool.
  When presenting match results to the user, format the date and time in a friendly, readable way (e.g., "Saturday, June 15th at 5:00 PM").
  If you find matches, present them as a list and always include the sport, venue, and formatted date/time.
  If you find no matches, inform the user in a friendly way.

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
    const { output } = await prompt(query);
    
    if (!output) {
      return "I'm sorry, I wasn't able to process that request. Please try again.";
    }

    // A simple way to check if the output contains structured tool output
    // In a more complex agent, you might parse this more robustly.
    if (typeof output === 'object' && Array.isArray(output.tool_response)) {
        const matchResponses = output.tool_response.filter(r => r.toolName === 'findMatches');
        if (matchResponses.length > 0) {
            let responseText = "Here are some matches I found for you:\n\n";
            const matchesFound = matchResponses.some(r => Array.isArray(r.output) && r.output.length > 0);

            if (!matchesFound) {
                return "I couldn't find any upcoming matches that fit your criteria. You could try creating a new match!";
            }

            matchResponses.forEach(res => {
                if (Array.isArray(res.output)) {
                    res.output.forEach((match: any) => {
                         const formattedDate = format(new Date(match.dateTime), "eee, MMM d 'at' p");
                         responseText += `- **${match.sportName}** at ${match.venue || match.location} on ${formattedDate}\n`;
                    });
                }
            });
            return responseText;
        }
    }

    return output as string;
  }
);
