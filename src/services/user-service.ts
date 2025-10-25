
import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp, FirestoreError } from 'firebase/firestore';
import type { User } from 'firebase/auth';

export interface SportDetail {
    name: string;
    level: string;
    durationYears: number;
    frequencyMonthly: number;
    tags?: string[];
}

export interface Review {
    reviewerId: string;
    matchId: string;
    rating: number;
    tags: string[];
    createdAt: any; // serverTimestamp
    sport: string; // Added sport to review
}

export interface UserProfileData {
    // Fields from initial profile setup
    skillLevel: string;
    phoneNumber: string;
    isPhoneVerified: boolean;
    cnic: string;
    dob: string; 
    city: string;
    address: string;
    locationCaptured: boolean;

    // Fields from onboarding
    displayName: string;
    gender: string;
    username?: string;
    sportsPlayed: SportDetail[];
    profileComplete: boolean;

    // Optional email from auth
    email?: string | null;

    // Reviews data
    reviews?: Review[];

    // Timestamps
    createdAt?: any;
    updatedAt?: any;
}

export type SaveProfileResult = {
    success: boolean;
    isOffline: boolean;
    error?: any;
};


/**
 * Retrieves a user's profile from the 'users' collection in Firestore.
 * Handles offline errors gracefully.
 * @param uid The user's unique ID from Firebase Auth.
 * @returns The user profile data, or null if the profile doesn't exist or an error occurs.
 */
export async function getUserProfile(uid: string): Promise<UserProfileData | null> {
    if (!uid) return null;
    const docRef = doc(db, 'users', uid);
    try {
        const docSnap = await getDoc(docRef);
        return docSnap.exists() ? (docSnap.data() as UserProfileData) : null;
    } catch (error) {
        if (error instanceof FirestoreError && error.code === 'unavailable') {
            console.warn(`[Offline] Could not fetch profile for user ${uid}. Returning null.`);
            // Returning null is acceptable here as the UI is designed to handle it.
            return null;
        }
        // For other errors, we log them but don't re-throw to prevent crashes.
        console.error(`[Firestore Error] Failed to get user profile for ${uid}:`, error);
        return null;
    }
}

/**
 * Creates or updates a user's profile in Firestore with robust merging and error handling.
 * @param user The Firebase Auth user object.
 * @param profileData The partial profile data to save.
 * @returns A result object indicating success, offline status, and any error.
 */
export async function saveUserProfile(user: User, profileData: Partial<UserProfileData>): Promise<SaveProfileResult> {
    const docRef = doc(db, 'users', user.uid);
    
    try {
        const docSnap = await getDoc(docRef).catch(error => {
            // Handle offline error on the initial read
            if (error instanceof FirestoreError && error.code === 'unavailable') {
                console.warn(`[Offline] Cannot read existing profile for user ${user.uid} before saving. Proceeding with optimistic write.`);
                return null; // Treat as if user doesn't exist to allow setDoc to proceed
            }
            throw error; // Re-throw other read errors
        });

        if (docSnap && docSnap.exists()) {
            // User profile exists, merge new data with existing data
            const dataToUpdate = {
                ...profileData,
                email: user.email, // Always ensure email is synced
                updatedAt: serverTimestamp(),
            };
            await updateDoc(docRef, dataToUpdate);
        } else {
            // New user profile or could not read existing one, create with all fields by merging with defaults
            const defaultData: Partial<UserProfileData> = {
                displayName: user.displayName || '',
                email: user.email,
                gender: '',
                skillLevel: 'Beginner',
                phoneNumber: '',
                isPhoneVerified: false,
                cnic: '',
                dob: '',
                city: '',
                address: '',
                locationCaptured: false,
                sportsPlayed: [],
                profileComplete: false,
                reviews: [],
            };

            const dataToSet = {
                ...defaultData,
                ...profileData, // Overwrite defaults with any provided data
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            };
            await setDoc(docRef, dataToSet);
        }
        return { success: true, isOffline: false };
    } catch (error) {
         if (error instanceof FirestoreError && error.code === 'unavailable') {
            console.warn(`[Offline] Could not save profile for user ${user.uid}. The changes will be synced later.`);
            // Don't throw, let Firestore handle offline persistence.
            return { success: true, isOffline: true };
        }
        console.error(`[Firestore Error] Failed to save user profile for ${user.uid}:`, error);
        return { success: false, isOffline: false, error };
    }
}


/**
 * Checks if a user's profile is complete based on the profileComplete flag.
 * Handles offline errors gracefully.
 * @param uid The user's unique ID.
 * @returns True if the profile is complete, false otherwise or in case of an offline error.
 */
export async function isProfileComplete(uid: string): Promise<boolean> {
    try {
        const profile = await getUserProfile(uid);
        // If profile is null (e.g., offline), we treat it as incomplete.
        // The UI should not lock in this case.
        return !!profile && profile.profileComplete === true;
    } catch (error) {
        // If getUserProfile throws (which it now only does for non-offline errors),
        // we'll catch it here and assume false to be safe.
        console.error("Error checking profile completeness:", error);
        return false;
    }
}
