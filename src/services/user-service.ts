
import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import type { User } from 'firebase/auth';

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
    username?: string;
    sportsPlayed: SportDetail[];
    profileComplete: boolean;

    // Optional email from auth
    email?: string | null;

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
 * This is an "upsert" operation that reads existing data first,
 * merges the new data, and then writes it back to ensure data integrity.
 * @param user The Firebase Auth user object.
 * @param profileData The partial profile data to save.
 */
export async function saveUserProfile(user: User, profileData: Partial<UserProfileData>) {
    const docRef = doc(db, 'users', user.uid);
    const existingProfileSnap = await getDoc(docRef);

    if (existingProfileSnap.exists()) {
        // User profile exists, merge new data with existing data
        const existingData = existingProfileSnap.data() as UserProfileData;
        const dataToUpdate = {
            ...existingData,
            ...profileData,
            email: user.email, // Always ensure email is synced
            updatedAt: serverTimestamp(),
        };
        await updateDoc(docRef, dataToUpdate);
    } else {
        // New user profile, create with all fields by merging with defaults
        const defaultData: UserProfileData = {
            displayName: user.displayName || '',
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
        };

        const dataToSet = {
            ...defaultData,
            ...profileData, // Overwrite defaults with any provided data
            email: user.email,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        };
         await setDoc(docRef, dataToSet);
    }
}


/**
 * Checks if a user's profile is complete based on critical fields.
 * @param uid The user's unique ID.
 * @returns True if the profile is complete, false otherwise.
 */
export async function isProfileComplete(uid: string): Promise<boolean> {
    const profile = await getUserProfile(uid);
    return !!profile && profile.profileComplete === true;
}
