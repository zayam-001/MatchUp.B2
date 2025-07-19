
"use server";

import { auth, db } from "@/lib/firebase";
import { getUserProfile } from "@/services/user-service";
import { getSmartMatchRecommendations } from "@/ai/flows/smart-match-recommendations";
import { venues } from "@/lib/venue-data";
import type { Venue, Match } from "@/lib/types";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { getAuth } from "firebase/auth";

export async function createMatch(matchData: Omit<Match, 'id' | 'participants'>) {
    const user = getAuth().currentUser;
    if (!user) {
        throw new Error("User is not authenticated.");
    }
    
    const newMatch = {
        ...matchData,
        creatorId: user.uid,
        participants: [user.uid], // Initially, only the creator is a participant
        status: 'upcoming',
        createdAt: serverTimestamp(),
    };

    const docRef = await addDoc(collection(db, "matches"), newMatch);
    
    return {
        matchId: docRef.id,
    };
}


export async function runSmartMatchRecommendations() {
  const user = getAuth().currentUser;
  if (!user) {
    return { recommendedMatches: [] };
  }

  // 1. Get the current user's profile to understand their preferences.
  const userProfile = await getUserProfile(user.uid);
  let userEngagementHistory = `User ID: ${user.uid}\n`;
  if (userProfile) {
    userEngagementHistory += `Overall Skill Level: ${userProfile.skillLevel}\n`;
    if (userProfile.sportsPlayed && userProfile.sportsPlayed.length > 0) {
      const sportsSummary = userProfile.sportsPlayed
        .map(sport => `${sport.name} (Skill: ${sport.level})`)
        .join(', ');
      userEngagementHistory += `Plays: ${sportsSummary}\n`;
    }
  } else {
    userEngagementHistory += `No profile details available. New user.\n`;
  }
  
  // 2. Construct a list of available matches from venue data.
  // In a real app, this would come from a 'matches' collection.
  const availableMatchesForAI = venues.flatMap(venue => 
    venue.sports.map(sport => ({
      sport,
      city: venue.city,
      venue: venue.name,
      skillLevel: "Any", // A real system would have specific match skill levels
    }))
  );

  if (availableMatchesForAI.length === 0) {
    return { recommendedMatches: [] };
  }

  // 3. Call the AI with the gathered data.
  const result = await getSmartMatchRecommendations({
    userEngagementHistory: userEngagementHistory,
    availableMatches: JSON.stringify(availableMatchesForAI, null, 2),
  });

  return result.recommendedMatches.length > 0 ? result : { recommendedMatches: [] };
}

export async function runSuggestVenues(sport: string, city: string): Promise<Venue[]> {
  // In a real app, this would be a call to a Genkit flow with more complex logic.
  // For now, we simulate it by filtering placeholder data.
  console.log(`Searching for ${sport} venues in ${city}`);
  const suggested = venues.filter(
    (venue) => venue.city === city && venue.sports.includes(sport)
  );
  return suggested.slice(0, 3); // Return top 3 matches
}
