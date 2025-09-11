import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc, serverTimestamp, FirestoreError } from 'firebase/firestore';
import type { User } from 'firebase/auth';
import type { UserProfile } from '@/lib/types';

export type SaveProfileResult = {
    success: boolean;
    isOffline: boolean;
    error?: any;
};

/**
 * Retrieves a user's profile from the 'users' collection in Firestore.
 * @param uid The user's unique ID from Firebase Auth.
 * @returns The user profile data, or null if the profile doesn't exist.
 */
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
    if (!uid) return null;
    const docRef = doc(db, 'users', uid);
    try {
        const docSnap = await getDoc(docRef);
        return docSnap.exists() ? (docSnap.data() as UserProfile) : null;
    } catch (error) {
        console.error(`[Firestore Error] Failed to get user profile for ${uid}:`, error);
        throw error;
    }
}

/**
 * Creates a new user profile in Firestore. This is typically called only on sign-up.
 * @param user The Firebase Auth user object.
 * @returns A result object indicating success and any error.
 */
export async function createUserProfile(user: User): Promise<SaveProfileResult> {
    const docRef = doc(db, 'users', user.uid);
    try {
        const newUserProfile: UserProfile = {
            name: user.displayName || 'New User',
            email: user.email || '',
            sportPreferences: [],
            createdAt: serverTimestamp(),
            attendanceCount: 0,
            matchesPlayed: 0,
            wins: 0,
            losses: 0,
            leaderboardPoints: 0
        };
        await setDoc(docRef, newUserProfile);
        return { success: true, isOffline: false };
    } catch (error) {
        if (error instanceof FirestoreError && error.code === 'unavailable') {
            console.warn(`[Offline] Could not create profile for user ${user.uid}. It will be synced later.`);
            return { success: true, isOffline: true };
        }
        console.error(`[Firestore Error] Failed to create user profile for ${user.uid}:`, error);
        return { success: false, isOffline: false, error };
    }
}
