
"use server";

import { db } from "@/lib/firebase";
import { getUserProfile, type UserProfile } from "@/services/user-service";
import { getSmartMatchRecommendations } from "@/ai/flows/smart-match-recommendations";
import { zenixChat } from "@/ai/flows/zenix-chat";
import { venues as defaultVenues } from "@/lib/venue-data";
import type { Venue, Match, Participant } from "@/lib/types";
import { collection, doc, runTransaction, serverTimestamp, getDocs, query, where, addDoc } from "firebase/firestore";

// Match data coming from the form, omitting fields that will be generated
type MatchCreationData = Omit<Match, 'id' | 'creatorId' | 'status' | 'participants' | 'createdAt' | 'isPublicAndUpcoming' | 'isPublic'> & { isPrivate: boolean };

export async function createMatch(matchData: MatchCreationData, uid: string) {
    if (!uid) {
        throw new Error("User is not authenticated.");
    }

    // 1. Read operations first
    const userProfile = await getUserProfile(uid);
    if (!userProfile) {
        throw new Error("User profile not found.");
    }
    
    // 2. Prepare data for transaction
    const newMatchData: Omit<Match, 'id'> = {
        creatorId: uid,
        sportName: matchData.sportName,
        location: matchData.location,
        dateTime: matchData.dateTime, // This is now a single field
        skillLevel: matchData.skillLevel,
        isPublic: !matchData.isPrivate,
        createdAt: serverTimestamp(),
        venue: matchData.venue,
        requiredTags: matchData.requiredTags,
        description: matchData.description,
        status: 'upcoming',
        maxParticipants: matchData.maxParticipants,
        participants: [uid], // Start with the creator
    };

    const newParticipantData: Omit<Participant, 'id' | 'user' | 'match'> = {
        userId: uid,
        matchId: '', // Will be set after match is created
        joinedAt: serverTimestamp(),
        status: 'confirmed',
    };

    // 3. Execute write operations in a transaction
    try {
        const newMatchRef = doc(collection(db, "matches"));
        
        await runTransaction(db, async (transaction) => {
            // Create the match
            transaction.set(newMatchRef, newMatchData);

            // Create the participant sub-collection document
            const participantRef = doc(db, "matches", newMatchRef.id, "participants", uid);
            const finalParticipantData = { ...newParticipantData, matchId: newMatchRef.id };
            transaction.set(participantRef, finalParticipantData);
        });

        return { matchId: newMatchRef.id };

    } catch (error) {
        console.error("Failed to create match: ", error);
        throw new Error("Failed to create match. Please try again.");
    }
}


export async function runSmartMatchRecommendations(): Promise<Match[]> {
  let userEngagementHistory = `User has recently played Padel and Tennis in Karachi.`;
  
  const matchesQuery = query(
      collection(db, 'matches'),
      where('isPublic', '==', true),
      where('status', '==', 'upcoming')
  );

  const querySnapshot = await getDocs(matchesQuery);
  const availableMatches = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Match[];

  if (availableMatches.length === 0) {
    return [];
  }

  // Sanitize matches for the AI model
  const sanitizedMatches = availableMatches.map(match => ({
      id: match.id,
      sportName: match.sportName,
      location: match.location,
      skillLevel: match.skillLevel,
      dateTime: match.dateTime,
      venue: match.venue,
      maxParticipants: match.maxParticipants,
      participants: match.participants,
  }));

  const result = await getSmartMatchRecommendations({
    userEngagementHistory: userEngagementHistory,
    availableMatches: sanitizedMatches,
  });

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
