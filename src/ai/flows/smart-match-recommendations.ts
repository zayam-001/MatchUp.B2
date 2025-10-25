// This is a server-side file.
'use server';

/**
 * @fileOverview Provides smart match recommendations based on user engagement patterns.
 *
 * - getSmartMatchRecommendations - A function that returns a list of recommended matches for a user.
 * - SmartMatchRecommendationsInput - The input type for the getSmartMatchRecommendations function.
 * - SmartMatchRecommendationsOutput - The return type for the getSmartMatchRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import type { Match } from '@/lib/types';

const SmartMatchRecommendationsInputSchema = z.object({
  userEngagementHistory: z.string().describe('A string containing the user engagement history, including past matches, sports, locations, and skill levels the user has interacted with.'),
  availableMatches: z.array(z.any()).describe('An array of available match objects with details about the sport, city, skill level, date, time, venue, and participants.'),
});
export type SmartMatchRecommendationsInput = z.infer<typeof SmartMatchRecommendationsInputSchema>;

// The output schema now expects full match objects.
const SmartMatchRecommendationsOutputSchema = z.array(z.any());

export type SmartMatchRecommendationsOutput = Match[];

export async function getSmartMatchRecommendations(input: SmartMatchRecommendationsInput): Promise<SmartMatchRecommendationsOutput> {
  return smartMatchRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'smartMatchRecommendationsPrompt',
  input: {schema: SmartMatchRecommendationsInputSchema},
  output: {schema: SmartMatchRecommendationsOutputSchema},
  prompt: `You are an AI assistant for the MatchUp app. Your goal is to provide smart, personalized match recommendations.

Analyze the user's engagement history and the list of available matches.
Based on this analysis, select up to 3 matches from the "availableMatches" that are the best fit for the user.
Return the full JSON objects for the recommended matches as an array. Do not invent new matches.

The output must be a JSON array of match objects.

User Engagement History:
{{{userEngagementHistory}}}

Available Matches:
{{{json availableMatches}}}
`,
});

const smartMatchRecommendationsFlow = ai.defineFlow(
  {
    name: 'smartMatchRecommendationsFlow',
    inputSchema: SmartMatchRecommendationsInputSchema,
    outputSchema: SmartMatchRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output || [];
  }
);
