
'use server';

import { db } from '@/lib/firebase';
import { doc, runTransaction, serverTimestamp, arrayUnion, arrayRemove, writeBatch, collection, FirestoreError, getDoc } from 'firebase/firestore';
import type { Match, Participant, UserProfile } from '@/lib/types';


async function getUserProfileForAction(userId: string): Promise<UserProfile> {
    try {
        const userDoc = await getDoc(doc(db, 'users', userId));
        if (!userDoc.exists()) {
            throw new Error('User profile not found.');
        }
        return { id: userDoc.id, ...userDoc.data() } as UserProfile;
    } catch (error) {
        if (error instanceof FirestoreError && error.code === 'unavailable') {
           throw new Error("You are offline. Could not verify user profile.");
        }
        throw error;
    }
}


export async function joinMatch(matchId: string, userId: string) {
  if (!matchId || !userId) {
    throw new Error('Match ID and User ID are required.');
  }

  const matchRef = doc(db, 'matches', matchId);
  const participantRef = doc(db, `matches/${matchId}/participants`, userId);

  try {
    await runTransaction(db, async (transaction) => {
      const matchDoc = await transaction.get(matchRef);
      if (!matchDoc.exists()) {
        throw new Error('Match not found.');
      }
      
      const userProfile = await getUserProfileForAction(userId);
      // userProfile is implicitly validated by the function above
      
      const matchData = matchDoc.data() as Match;

      if (matchData.status !== 'upcoming') {
        throw new Error(`Cannot join match. Status is: ${matchData.status}`);
      }
      if (matchData.participants.length >= matchData.maxParticipants) {
        throw new Error('Match is already full.');
      }
      if (matchData.participants.includes(userId)) {
        // This check is a safeguard, the UI should prevent this.
        return;
      }
      
      const newParticipantData: Omit<Participant, 'id'> = {
        userId: userId,
        matchId: matchId,
        joinedAt: serverTimestamp(),
        status: 'confirmed',
      };
      
      transaction.set(participantRef, newParticipantData);
      
      const newParticipantCount = matchData.participants.length + 1;
      const newStatus = newParticipantCount >= matchData.maxParticipants ? 'full' : 'upcoming';
      
      transaction.update(matchRef, {
        participants: arrayUnion(userId),
        status: newStatus,
      });
    });
  } catch (error) {
    console.error('Failed to join match:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('An unexpected error occurred while joining the match.');
  }
}


export async function leaveMatch(matchId: string, userId: string) {
    if (!matchId || !userId) {
        throw new Error('Match ID and User ID are required.');
    }

    const matchRef = doc(db, 'matches', matchId);
    const participantRef = doc(db, `matches/${matchId}/participants`, userId);

    try {
        await runTransaction(db, async (transaction) => {
            const matchDoc = await transaction.get(matchRef);
            if (!matchDoc.exists()) {
                throw new Error("Match not found.");
            }

            const matchData = matchDoc.data() as Match;

            if (!matchData.participants.includes(userId)) {
                // To prevent errors if user clicks quickly multiple times
                return;
            }
             if (matchData.creatorId === userId) {
                throw new Error("The match creator cannot leave the match. You can cancel it instead.");
            }

            transaction.delete(participantRef);

             const newStatus = matchData.participants.length - 1 < matchData.maxParticipants ? 'upcoming' : 'full';
            transaction.update(matchRef, {
                participants: arrayRemove(userId),
                status: newStatus,
            });
        });
    } catch (error) {
        console.error('Failed to leave match:', error);
        if (error instanceof Error) {
            throw error;
        }
        throw new Error('An unexpected error occurred while leaving the match.');
    }
}

    