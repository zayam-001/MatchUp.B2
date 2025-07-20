
'use server';

import { db } from '@/lib/firebase';
import { doc, runTransaction, serverTimestamp, arrayUnion, arrayRemove, writeBatch } from 'firebase/firestore';
import type { Match, Participant } from '@/lib/types';
import { getUserProfile } from '@/services/user-service';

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
      
      const userProfile = await getUserProfile(userId);
      if (!userProfile) {
        throw new Error('User profile not found.');
      }

      const matchData = matchDoc.data() as Match;

      if (matchData.status !== 'upcoming') {
        throw new Error(`Cannot join match. Status is: ${matchData.status}`);
      }
      if (matchData.participants.length >= matchData.maxParticipants) {
        throw new Error('Match is already full.');
      }
      if (matchData.participants.includes(userId)) {
        throw new Error('You have already joined this match.');
      }
      
      const newParticipantData: Participant = {
        userId: userId,
        displayName: userProfile.displayName || 'Anonymous User',
        joinedAt: serverTimestamp(),
        status: 'confirmed',
        paymentStatus: matchData.pmsEnabled ? 'unpaid' : 'paid', 
        protectionPaid: false,
        attendanceStatus: 'pending',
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
                throw new Error("You are not a participant in this match.");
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
