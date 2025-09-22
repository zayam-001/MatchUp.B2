
"use server";

import { db } from "@/lib/firebase";
import { getUserProfile } from "@/services/user-service";
import { getSmartMatchRecommendations } from "@/ai/flows/smart-match-recommendations";
import { venues } from "@/lib/venue-data";
import type { Venue, Match, MatchCreationData, Participant } from "@/lib/types";
import { collection, doc, runTransaction, serverTimestamp, writeBatch, setDoc } from "firebase/firestore";
import { matches as dummyMatches } from "@/lib/placeholder-data";


export async function createMatch(matchData: MatchCreationData, uid: string) {
    if (!uid) {
        throw new Error("User is not authenticated.");
    }

    try {
        const userProfile = await getUserProfile(uid);
        if (!userProfile) {
            throw new Error("User profile not found.");
        }

        const newMatchRef = doc(collection(db, "matches"));
        const participantRef = doc(db, `matches/${newMatchRef.id}/participants`, uid);

        const newMatchData: Omit<Match, 'id'> = {
            ...matchData,
            creatorId: uid,
            status: 'upcoming',
            createdAt: serverTimestamp(),
            participants: [uid],
            isPublicAndUpcoming: matchData.matchType === 'public',
        };

        const creatorParticipantData: Participant = {
            userId: uid,
            displayName: userProfile.displayName || userProfile.name || "Creator",
            joinedAt: serverTimestamp(),
            paymentStatus: 'paid', // Creator doesn't need to pay
            protectionPaid: false,
            attendanceStatus: 'pending',
            status: 'confirmed',
        };

        await runTransaction(db, async (transaction) => {
            transaction.set(newMatchRef, newMatchData);
            transaction.set(participantRef, creatorParticipantData);
        });
        
        return { matchId: newMatchRef.id };

    } catch (error) {
        console.error("Transaction failed: ", error);
        throw new Error("Failed to create match. Please try again.");
    }
}


export async function runSmartMatchRecommendations() {
  // This needs to be called from a client component that can provide the user
  // For now, it will not have user context
  let userEngagementHistory = `New user.\n`;
  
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

export async function seedDatabaseWithMatches() {
    try {
        const batch = writeBatch(db);

        dummyMatches.forEach(match => {
            const { id, ...matchData } = match;
            const docRef = doc(db, 'matches', id);
            batch.set(docRef, matchData);
        });

        await batch.commit();
        console.log("Database seeded successfully with dummy matches.");
        return { success: true, message: `${dummyMatches.length} matches have been added to your database.` };
    } catch (error) {
        console.error("Error seeding database:", error);
        return { success: false, message: "Failed to seed database. Check server logs." };
    }
}
