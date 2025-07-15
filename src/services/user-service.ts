
import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import type { User } from 'firebase/auth';

// This is the data we'll store in Firestore, separate from the Auth user object.
export interface UserProfile {
    skillLevel: string;
    phoneNumber: string;
    isPhoneVerified: boolean;
    cnic: string;
    dob: string; // Storing as ISO string
    city: string;
    address: string;
    selectedSports: string[];
    locationCaptured: boolean;
    createdAt?: any;
    updatedAt?: any;
}

/**
 * Retrieves a user's profile from the 'users' collection in Firestore.
 * @param uid The user's unique ID from Firebase Auth.
 * @returns The user profile data, or null if the profile doesn't exist.
 */
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
    if (!uid) return null;
    const docRef = doc(db, 'users', uid);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? (docSnap.data() as UserProfile) : null;
}

/**
 * Creates or updates a user's profile in Firestore.
 * This is an "upsert" operation.
 * @param user The Firebase Auth user object.
 * @param profileData The profile data to save.
 */
export async function saveUserProfile(user: User, profileData: Omit<UserProfile, 'createdAt' | 'updatedAt'>) {
    const docRef = doc(db, 'users', user.uid);
    const existingProfile = await getDoc(docRef);

    const dataToSave = {
        ...profileData,
        updatedAt: serverTimestamp(),
    };

    if (existingProfile.exists()) {
        // Profile exists, just update it
        await updateDoc(docRef, dataToSave);
    } else {
        // New profile, create it with createdAt
         await setDoc(docRef, {
            ...dataToSave,
            createdAt: serverTimestamp(),
        });
    }
}
