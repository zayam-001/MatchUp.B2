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

const RecommendedMatchSchema = z.object({
    sport: z.string().describe('The sport of the recommended match.'),
    city: z.string().describe('The city where the match is located.'),
    skillLevel: z.string().describe('The required skill level for the match.'),
    reason: z.string().describe('A brief, compelling reason (1-2 sentences) why this match is a good fit for the user, based on their history.'),
    suggestedVenues: z.array(z.string()).describe("A list of 2-3 specific venue names from the 'Available Matches' list that are suitable for this recommendation."),
});

const SmartMatchRecommendationsOutputSchema = z.object({
  recommendedMatches: z.array(RecommendedMatchSchema).describe("A list of 3 recommended matches that best fit the user's profile and history."),
});
export type SmartMatchRecommendationsOutput = z.infer<typeof SmartMatchRecommendationsOutputSchema>;

export async function getSmartMatchRecommendations(input: SmartMatchRecommendationsInput): Promise<SmartMatchRecommendationsOutput> {
  return smartMatchRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'smartMatchRecommendationsPrompt',
  input: {schema: SmartMatchRecommendationsInputSchema},
  output: {schema: SmartMatchRecommendationsOutputSchema},
  prompt: `You are an AI assistant for the MatchUp app. Your goal is to provide smart, personalized match recommendations.

Analyze the user's engagement history and the list of available matches.
Based on this analysis, generate a list of 3 recommended matches that are the best fit for the user.
For each recommendation, provide a compelling reason why it's a good match, referencing their past activities or stated preferences.
For each recommendation, you MUST also suggest 2-3 specific venue names from the provided "Available Matches" list.

The output must be a JSON object that conforms to the provided schema.

User Engagement History:
{{{userEngagementHistory}}}

Available Matches (in JSON format):
{{{availableMatches}}}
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
    return output!;
  }
);
