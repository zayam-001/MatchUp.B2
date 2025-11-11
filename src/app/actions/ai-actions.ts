

"use server";

import { db } from "@/lib/firebase";
import { getUserProfile, type UserProfile } from "@/services/user-service";
import { getSmartMatchRecommendations } from "@/ai/flows/smart-match-recommendations";
import { zenixChat } from "@/ai/flows/zenix-chat";
import { venues as defaultVenues } from "@/lib/venue-data";
import type { Venue, Match, Participant } from "@/lib/types";
import { collection, doc, runTransaction, serverTimestamp, getDocs, query, where, addDoc, updateDoc } from "firebase/firestore";

// Match data coming from the form, omitting fields that will be generated
type MatchCreationData = Omit<Match, 'id' | 'creatorId' | 'status' | 'participants' | 'createdAt'>;


export async function createMatch(matchData: MatchCreationData, uid: string, cost: number = 0) {
    if (!uid) {
        throw new Error("User is not authenticated.");
    }
    
    const userProfile = await getUserProfile(uid);
    if (!userProfile) throw new Error("User profile not found.");

    if (cost > 0 && (userProfile.matchPoints || 0) < cost) {
        throw new Error("Insufficient MatchPoints.");
    }

    const newMatchRef = doc(collection(db, "matches"));
    const userRef = doc(db, "users", uid);

    const matchToCreate: Omit<Match, 'id'> = {
        ...matchData,
        creatorId: uid,
        status: 'upcoming',
        participants: [uid], // Creator is the first participant
        createdAt: serverTimestamp(),
    };

    const participantData: Omit<Participant, 'id'> = {
        userId: uid,
        matchId: newMatchRef.id,
        joinedAt: serverTimestamp(),
        status: 'confirmed',
    };

    try {
        await runTransaction(db, async (transaction) => {
            // Deduct points if it's a competitive match
            if (cost > 0) {
                 const currentPoints = userProfile.matchPoints || 0;
                 transaction.update(userRef, { matchPoints: currentPoints - cost });
            }

            // Create the main match document
            transaction.set(newMatchRef, matchToCreate);

            // Create the participant document in the subcollection
            const participantRef = doc(db, 'matches', newMatchRef.id, 'participants', uid);
            transaction.set(participantRef, participantData);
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
    const zenixAgentUrl = 'https://zenix-ai-sports-agent-137240340851.us-west1.run.app/';
    try {
        const response = await fetch(zenixAgentUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ prompt: query }),
        });

        if (!response.ok) {
            const errorBody = await response.text();
            console.error('Zenix agent error response:', errorBody);
            throw new Error(`Zenix agent returned an error: ${response.statusText}`);
        }

        const data = await response.json();
        
        // Assuming the agent returns a JSON object with a "response" field
        if (data && typeof data.response === 'string') {
            return data.response;
        } else {
            // Fallback for unexpected response structure
            return JSON.stringify(data);
        }
    } catch (error) {
        console.error('Failed to fetch from Zenix agent:', error);
        throw new Error('Could not connect to the Zenix AI agent.');
    }
}
