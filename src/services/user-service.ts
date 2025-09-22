
import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc, serverTimestamp, FirestoreError, collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import type { User } from 'firebase/auth';
import type { UserProfile, Match } from '@/lib/types';

export type UserProfileData = Partial<UserProfile>;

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
 * Retrieves all matches a user has participated in.
 * @param uid The user's unique ID.
 * @returns An array of Match objects.
 */
export async function getUserMatches(uid: string): Promise<Match[]> {
    if (!uid) return [];
    const matchesRef = collection(db, 'matches');
    const q = query(
        matchesRef, 
        where('participants', 'array-contains', uid),
        orderBy('date', 'desc') // Order by date to easily find the latest
    );
    try {
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Match));
    } catch (error) {
        console.error(`[Firestore Error] Failed to get matches for user ${uid}:`, error);
        // This might fail if the required index doesn't exist. For now, we'll return empty.
        // The console will show the error and link to create the index.
        return [];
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
            leaderboardPoints: 0,
            profileComplete: false, // Explicitly set to false initially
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


/**
 * Saves or updates a user's profile data. It merges the new data with existing data.
 * @param user The Firebase Auth user object.
 * @param profileData The partial profile data to save.
 * @returns A result object indicating success and any error.
 */
export async function saveUserProfile(user: User, profileData: UserProfileData): Promise<SaveProfileResult> {
    const docRef = doc(db, 'users', user.uid);
    try {
        // Use setDoc with merge: true to create or update the document.
        await setDoc(docRef, profileData, { merge: true });
        return { success: true, isOffline: false };
    } catch (error) {
        if (error instanceof FirestoreError && error.code === 'unavailable') {
            console.warn(`[Offline] Could not save profile for user ${user.uid}. It will be synced later.`);
            // When offline, Firestore handles the write locally, so we can consider it a success.
            return { success: true, isOffline: true };
        }
        console.error(`[Firestore Error] Failed to save user profile for ${user.uid}:`, error);
        return { success: false, isOffline: false, error };
    }
}
