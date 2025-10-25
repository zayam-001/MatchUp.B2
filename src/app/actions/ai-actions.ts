
"use server";

import { db } from "@/lib/firebase";
import { getUserProfile } from "@/services/user-service";
import { getSmartMatchRecommendations } from "@/ai/flows/smart-match-recommendations";
import { venues as defaultVenues } from "@/lib/venue-data";
import type { Venue, Match } from "@/lib/types";
import { collection, doc, runTransaction, serverTimestamp, writeBatch, addDoc } from "firebase/firestore";
import { matches as dummyMatches } from "@/lib/placeholder-data";

// Match data coming from the form, omitting fields that will be generated
type MatchCreationData = Omit<Match, 'id' | 'creatorId' | 'status' | 'participants' | 'createdAt' | 'venueId'>;

export async function createMatch(matchData: MatchCreationData, uid: string) {
    if (!uid) {
        throw new Error("User is not authenticated.");
    }

    try {
        // First, create the new venue in the 'venues' collection
        const venuesCollectionRef = collection(db, "venues");
        const newVenueData = {
            name: matchData.venue,
            city: matchData.city,
            area: matchData.address, // Using address as area for simplicity
            rating: 0, // Default rating
            sports: [matchData.sport],
            courts: [],
            imageUrl: 'https://placehold.co/600x400.png',
            imageHint: 'sports venue'
        };
        const newVenueRef = await addDoc(venuesCollectionRef, newVenueData);
        
        const matchId = await runTransaction(db, async (transaction) => {
            // 1. Create the main match document
            const newMatchRef = doc(collection(db, "matches"));
            const newMatchData: Omit<Match, 'id'> = {
                ...matchData,
                creatorId: uid,
                status: 'upcoming',
                createdAt: serverTimestamp(),
                participants: [uid], // Add creator to the participants list
                isPublicAndUpcoming: matchData.matchType === 'public', // New field
                venueId: newVenueRef.id, // Link to the newly created venue
            };
            transaction.set(newMatchRef, newMatchData);

            // 2. Create the participant document for the creator in the subcollection
            const participantRef = doc(db, "matches", newMatchRef.id, "participants", uid);
            const participantData = {
                joinedAt: serverTimestamp(),
                status: 'confirmed',
                paymentStatus: 'paid', // Assuming creator pays upon creation
                protectionPaid: matchData.pmsEnabled || false,
                attendanceStatus: 'pending',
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
  // This needs to be called from a client component that can provide the user
  // For now, it will not have user context
  let userEngagementHistory = `New user.\n`;
  
  const availableMatchesForAI = defaultVenues.flatMap(venue => 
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
  const suggested = defaultVenues.filter(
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
