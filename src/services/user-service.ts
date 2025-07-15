
import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import type { User } from 'firebase/auth';

// This is the data we'll store in Firestore, separate from the Auth user object.
export interface SportDetail {
    name: string;
    level: string;
    durationYears: number;
    frequencyMonthly: number;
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
    selectedSports: SportDetail[];
    profileComplete: boolean;

    // Timestamps
    createdAt?: any;
    updatedAt?: any;
}


/**
 * Retrieves a user's profile from the 'users' collection in Firestore.
 * @param uid The user's unique ID from Firebase Auth.
 * @returns The user profile data, or null if the profile doesn't exist.
 */
export async function getUserProfile(uid: string): Promise<UserProfileData | null> {
    if (!uid) return null;
    const docRef = doc(db, 'users', uid);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? (docSnap.data() as UserProfileData) : null;
}

/**
 * Creates or updates a user's profile in Firestore.
 * This is an "upsert" operation that merges new data with existing data.
 * @param user The Firebase Auth user object.
 * @param profileData The partial profile data to save.
 */
export async function saveUserProfile(user: User, profileData: Partial<UserProfileData>) {
    const docRef = doc(db, 'users', user.uid);
    const existingProfileSnap = await getDoc(docRef);

    const dataToSave = {
        ...profileData,
        updatedAt: serverTimestamp(),
    };

    if (existingProfileSnap.exists()) {
        // Profile exists, merge new data with existing data
        await updateDoc(docRef, dataToSave);
    } else {
        // New profile, create it with createdAt
         await setDoc(docRef, {
            ...dataToSave,
            createdAt: serverTimestamp(),
        }, { merge: true }); // Use merge to be safe
    }
}

/**
 * Checks if a user's profile is complete based on critical fields.
 * @param uid The user's unique ID.
 * @returns True if the profile is complete, false otherwise.
 */
export async function isProfileComplete(uid: string): Promise<boolean> {
    const profile = await getUserProfile(uid);
    // A profile is complete if the document exists and the `profileComplete` flag is true.
    return !!profile && profile.profileComplete === true;
}
