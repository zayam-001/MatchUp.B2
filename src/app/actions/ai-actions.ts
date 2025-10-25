
"use server";

import { db } from "@/lib/firebase";
import { getUserProfile } from "@/services/user-service";
import { getSmartMatchRecommendations } from "@/ai/flows/smart-match-recommendations";
import { zenixChat } from "@/ai/flows/zenix-chat";
import { venues as defaultVenues } from "@/lib/venue-data";
import type { Venue, Match } from "@/lib/types";
import { collection, doc, runTransaction, serverTimestamp, writeBatch, addDoc, getDocs, query, where } from "firebase/firestore";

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


export async function runSmartMatchRecommendations(): Promise<Match[]> {
  // This needs to be called from a client component that can provide the user
  // For now, it will not have user context
  let userEngagementHistory = `User has recently played Padel and Tennis in Karachi.`;
  
  // Fetch real, upcoming public matches from Firestore
  const matchesQuery = query(
      collection(db, 'matches'),
      where('isPublicAndUpcoming', '==', true)
  );

  const querySnapshot = await getDocs(matchesQuery);
  const availableMatches = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Match[];

  if (availableMatches.length === 0) {
    return [];
  }

  // Sanitize matches for the AI model to prevent circular references or overly large objects
  const sanitizedMatches = availableMatches.map(match => ({
      id: match.id,
      sport: match.sport,
      city: match.city,
      skillLevel: match.skillLevel,
      date: match.date,
      time: match.time,
      venue: match.venue,
      maxParticipants: match.maxParticipants,
      participants: match.participants,
      matchType: match.matchType,
      pmsEnabled: match.pmsEnabled,
  }));

  const result = await getSmartMatchRecommendations({
    userEngagementHistory: userEngagementHistory,
    availableMatches: sanitizedMatches,
  });

  // The AI returns an array of match objects. We find the full objects from our original fetch.
  const recommendedMatchIds = result.map((rec: any) => rec.id);
  const fullRecommendedMatches = availableMatches.filter(match => recommendedMatchIds.includes(match.id));

  return fullRecommendedMatches;
}

export async function runSuggestVenues(sport: string, city: string): Promise<Venue[]> {
  console.log(`Searching for ${sport} venues in ${city}`);
  const suggested = defaultVenues.filter(
    (venue) => venue.city === city && venue.sports.includes(sport)
  );
  return suggested.slice(0, 3);
}

export async function runZenixChat(query: string): Promise<string> {
    const result = await zenixChat(query);
    return result;
}
