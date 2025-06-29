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

const SmartMatchRecommendationsInputSchema = z.object({
  userEngagementHistory: z.string().describe('A string containing the user engagement history, including past matches, sports, locations, and skill levels the user has interacted with.'),
  availableMatches: z.string().describe('A string containing a list of available matches with details about the sport, city, skill level, date, time, venue, and participants.'),
});
export type SmartMatchRecommendationsInput = z.infer<typeof SmartMatchRecommendationsInputSchema>;

const SmartMatchRecommendationsOutputSchema = z.object({
  recommendedMatches: z.string().describe('A list of recommended matches based on the user engagement history.'),
});
export type SmartMatchRecommendationsOutput = z.infer<typeof SmartMatchRecommendationsOutputSchema>;

export async function getSmartMatchRecommendations(input: SmartMatchRecommendationsInput): Promise<SmartMatchRecommendationsOutput> {
  return smartMatchRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'smartMatchRecommendationsPrompt',
  input: {schema: SmartMatchRecommendationsInputSchema},
  output: {schema: SmartMatchRecommendationsOutputSchema},
  prompt: `You are an AI assistant designed to provide smart match recommendations to users based on their past engagement patterns.

  Given the user's engagement history and a list of available matches, identify the matches that the user is most likely to enjoy and participate in. Consider factors such as sport, city, skill level, date, time, venue, and participants.

  User Engagement History: {{{userEngagementHistory}}}
  Available Matches: {{{availableMatches}}}

  Recommended Matches:`,
});

const smartMatchRecommendationsFlow = ai.defineFlow(
  {
    name: 'smartMatchRecommendationsFlow',
    inputSchema: SmartMatchRecommendationsInputSchema,
    outputSchema: SmartMatchRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
