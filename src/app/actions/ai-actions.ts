
"use server";

import { db } from "@/lib/firebase";
import { getUserProfile } from "@/services/user-service";
import { getSmartMatchRecommendations } from "@/ai/flows/smart-match-recommendations";
import { zenixChat } from "@/ai/flows/zenix-chat";
import { venues as defaultVenues } from "@/lib/venue-data";
import type { Venue, Match, Participant } from "@/lib/types";
import { collection, doc, runTransaction, serverTimestamp, writeBatch, addDoc, getDocs, query, where, limit } from "firebase/firestore";

// Match data coming from the form, omitting fields that will be generated
type MatchCreationData = Omit<Match, 'id' | 'creatorId' | 'status' | 'participants' | 'createdAt' | 'venueId'>;

export async function createMatch(matchData: MatchCreationData, uid: string) {
    if (!uid) {
        throw new Error("User is not authenticated.");
    }

    try {
        const matchId = await runTransaction(db, async (transaction) => {
            // 1. Get user profile to save their name
            const userProfile = await getUserProfile(uid);
            const creatorName = userProfile?.displayName || 'Creator';

            // 2. Check if venue exists or create a new one
            const venuesRef = collection(db, "venues");
            const q = query(venuesRef, where("name", "==", matchData.venue), where("city", "==", matchData.city), limit(1));
            const venueSnapshot = await getDocs(q);
            
            let venueId: string;

            if (!venueSnapshot.empty) {
                // Venue exists, use its ID
                venueId = venueSnapshot.docs[0].id;
            } else {
                // Venue doesn't exist, create it (but not within the transaction)
                const newVenueData = {
                    name: matchData.venue,
                    city: matchData.city,
                    area: matchData.address || '',
                    rating: 0,
                    sports: [matchData.sport],
                    courts: [],
                    imageUrl: 'https://placehold.co/600x400.png',
                    imageHint: 'sports venue'
                };
                const newVenueRef = doc(collection(db, "venues"));
                transaction.set(newVenueRef, newVenueData);
                venueId = newVenueRef.id;
            }

            // 3. Create the main match document
            const newMatchRef = doc(collection(db, "matches"));
            const newMatchData: Omit<Match, 'id'> = {
                ...matchData,
                creatorId: uid,
                status: 'upcoming',
                createdAt: serverTimestamp(),
                participants: [uid],
                isPublicAndUpcoming: matchData.matchType === 'public',
                venueId: venueId,
            };
            transaction.set(newMatchRef, newMatchData);

            // 4. Create the participant document for the creator
            const participantRef = doc(db, "matches", newMatchRef.id, "participants", uid);
            const participantData: Omit<Participant, 'userId' | 'displayName'> = {
                joinedAt: serverTimestamp(),
                status: 'confirmed',
                paymentStatus: 'paid', // Creator pays on creation
                protectionPaid: matchData.pmsEnabled || false,
                attendanceStatus: 'pending',
                // Add display name
                ...(userProfile && { displayName: userProfile.displayName }),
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
