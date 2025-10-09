
'use server';

import { db } from '@/lib/firebase';
import { doc, runTransaction, serverTimestamp, arrayUnion, arrayRemove, writeBatch, collection, addDoc, deleteDoc, updateDoc } from 'firebase/firestore';
import type { Match, Participant, JoinRequest } from '@/lib/types';
import { getUserProfile } from '@/services/user-service';
import { revalidatePath } from 'next/cache';

export async function requestToJoinMatch(matchId: string, userId: string, displayName: string) {
    if (!matchId || !userId) throw new Error('Match ID and User ID are required.');

    const matchRef = doc(db, 'matches', matchId);
    const requestRef = doc(collection(db, `matches/${matchId}/joinRequests`));
    const globalRequestRef = doc(db, 'joinRequests', requestRef.id);

    await runTransaction(db, async (transaction) => {
        const matchDoc = await transaction.get(matchRef);
        if (!matchDoc.exists()) throw new Error('Match not found.');
        
        const newRequest: Omit<JoinRequest, 'id'> = {
            matchId,
            requestedBy: userId,
            displayName,
            status: 'pending',
            requestedAt: serverTimestamp(),
            // Firestore rules should validate expiry, but we set it here for client-side logic
            expiresAt: new Date(Date.now() + 5 * 60 * 60 * 1000), 
        };
        transaction.set(requestRef, newRequest);
        transaction.set(globalRequestRef, newRequest); // Also create in global collection for user lookup
    });
    revalidatePath(`/match/${matchId}`);
}

export async function cancelJoinRequest(matchId: string, requestId: string) {
    const requestRef = doc(db, `matches/${matchId}/joinRequests`, requestId);
    const globalRequestRef = doc(db, 'joinRequests', requestId);

    const batch = writeBatch(db);
    batch.delete(requestRef);
    batch.delete(globalRequestRef);
    await batch.commit();
    revalidatePath(`/match/${matchId}`);
}

export async function acceptJoinRequest(matchId: string, request: JoinRequest) {
    const matchRef = doc(db, 'matches', matchId);
    const participantRef = doc(db, `matches/${matchId}/participants`, request.requestedBy);
    const requestRef = doc(db, `matches/${matchId}/joinRequests`, request.id);
    const globalRequestRef = doc(db, 'joinRequests', request.id);
    
    await runTransaction(db, async (transaction) => {
        const matchDoc = await transaction.get(matchRef);
        if (!matchDoc.exists()) throw new Error('Match not found.');
        
        const matchData = matchDoc.data() as Match;
        if (matchData.participants.length >= matchData.maxParticipants) {
            throw new Error('Match is already full.');
        }

        const newParticipant: Participant = {
            userId: request.requestedBy,
            displayName: request.displayName,
            joinedAt: serverTimestamp(),
            status: 'confirmed',
            paymentStatus: matchData.pmsEnabled ? 'unpaid' : 'paid',
            protectionPaid: false,
            attendanceStatus: 'pending',
        };
        transaction.set(participantRef, newParticipant);
        
        const newParticipantCount = matchData.participants.length + 1;
        const newStatus = newParticipantCount >= matchData.maxParticipants ? 'full' : 'upcoming';

        transaction.update(matchRef, { participants: arrayUnion(request.requestedBy), status: newStatus });
        transaction.update(requestRef, { status: 'accepted' });
        transaction.update(globalRequestRef, { status: 'accepted' });
    });
    revalidatePath(`/match/${matchId}`);
}

export async function declineJoinRequest(matchId: string, requestId: string) {
    const requestRef = doc(db, `matches/${matchId}/joinRequests`, requestId);
    const globalRequestRef = doc(db, 'joinRequests', requestId);
    
    const batch = writeBatch(db);
    batch.update(requestRef, { status: 'declined' });
    batch.update(globalRequestRef, { status: 'declined' });
    await batch.commit();

    revalidatePath(`/match/${matchId}`);
}


export async function joinMatch(matchId: string, userId: string) {
  // This function is now deprecated in favor of the request-to-join flow.
  // Kept for reference, but should not be called from new UI.
  throw new Error("Direct join is disabled. Please use the request-to-join flow.");
}


export async function leaveMatch(matchId: string, userId: string) {
    if (!matchId || !userId) throw new Error('Match ID and User ID are required.');

    const matchRef = doc(db, 'matches', matchId);
    const participantRef = doc(db, `matches/${matchId}/participants`, userId);

    await runTransaction(db, async (transaction) => {
        const matchDoc = await transaction.get(matchRef);
        if (!matchDoc.exists()) throw new Error("Match not found.");

        const matchData = matchDoc.data() as Match;
        if (!matchData.participants.includes(userId)) throw new Error("You are not a participant in this match.");
        if (matchData.creatorId === userId) throw new Error("The match creator cannot leave. You can cancel it instead.");

        transaction.delete(participantRef);
        const newStatus = matchData.participants.length - 1 < matchData.maxParticipants ? 'upcoming' : 'full';
        transaction.update(matchRef, { participants: arrayRemove(userId), status: newStatus });
    });
    revalidatePath(`/match/${matchId}`);
}
