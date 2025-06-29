"use server";

import { getSmartMatchRecommendations } from "@/ai/flows/smart-match-recommendations";
import { userEngagementHistory, availableMatchesForAI } from "@/lib/placeholder-data";

export async function runSmartMatchRecommendations() {
  // In a real app, you would fetch the current user's history
  // and currently available matches from your database.
  const result = await getSmartMatchRecommendations({
    userEngagementHistory,
    availableMatches: availableMatchesForAI,
  });
  return result;
}
