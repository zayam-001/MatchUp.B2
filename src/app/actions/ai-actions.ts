
"use server";

import { db } from "@/lib/firebase";
import { getUserProfile } from "@/services/user-service";
import { getSmartMatchRecommendations } from "@/ai/flows/smart-match-recommendations";
import { venues } from "@/lib/venue-data";
import type { Venue, Match } from "@/lib/types";
import { addDoc, collection, doc, runTransaction, serverTimestamp } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Match data coming from the form, omitting fields that will be generated
type MatchCreationData = Omit<Match, 'id' | 'creatorId' | 'status'>;

export async function createMatch(matchData: MatchCreationData, uid: string) {
    if (!uid) {
        throw new Error("User is not authenticated.");
    }

    try {
        const matchId = await runTransaction(db, async (transaction) => {
            // 1. Create the main match document
            const newMatchRef = doc(collection(db, "matches"));
            const newMatchData = {
                ...matchData,
                creatorId: uid,
                status: 'upcoming',
                createdAt: serverTimestamp(),
            };
            transaction.set(newMatchRef, newMatchData);

            // 2. Create the participant document for the creator in the subcollection
            const participantRef = doc(db, "matches", newMatchRef.id, "participants", uid);
            const participantData = {
                joinedAt: serverTimestamp(),
                status: 'confirmed',
            };
            transaction.set(participantRef, participantData);
            
            return newMatchRef.id;
        });

        return { matchId };

    } catch (error) {
        console.error("Transaction failed: ", error);
        throw new Error("Failed to create match. Please try again.");
    }
}


export async function runSmartMatchRecommendations() {
  const auth = getAuth();
  const user = auth.currentUser;
  if (!user) {
    return { recommendedMatches: [] };
  }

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
  
  const availableMatchesForAI = venues.flatMap(venue => 
    venue.sports.map(sport => ({
      sport,
      city: venue.city,
      venue: venue.name,
      skillLevel: "Any", 
    }))
  );

  if (availableMatchesForAI.length === 0) {
    return { recommendedMatches: [] };
  }

  const result = await getSmartMatchRecommendations({
    userEngagementHistory: userEngagementHistory,
    availableMatches: JSON.stringify(availableMatchesForAI, null, 2),
  });

  return result.recommendedMatches.length > 0 ? result : { recommendedMatches: [] };
}

export async function runSuggestVenues(sport: string, city: string): Promise<Venue[]> {
  console.log(`Searching for ${sport} venues in ${city}`);
  const suggested = venues.filter(
    (venue) => venue.city === city && venue.sports.includes(sport)
  );
  return suggested.slice(0, 3);
}
