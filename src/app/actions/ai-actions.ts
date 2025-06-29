"use server";

import { getSmartMatchRecommendations } from "@/ai/flows/smart-match-recommendations";
import { userEngagementHistory, availableMatchesForAI } from "@/lib/placeholder-data";
import { venues } from "@/lib/venue-data";
import type { Venue } from "@/lib/types";

export async function runSmartMatchRecommendations() {
  // In a real app, you would fetch the current user's history
  // and currently available matches from your database.
  const result = await getSmartMatchRecommendations({
    userEngagementHistory,
    availableMatches: availableMatchesForAI,
  });
  return result;
}

export async function runSuggestVenues(sport: string, city: string): Promise<Venue[]> {
  // In a real app, this would be a call to a Genkit flow with more complex logic.
  // For now, we simulate it by filtering placeholder data.
  console.log(`Searching for ${sport} venues in ${city}`);
  await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate network delay
  const suggested = venues.filter(
    (venue) => venue.city === city && venue.sports.includes(sport)
  );
  return suggested.slice(0, 3); // Return top 3 matches
}
