

import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp, FirestoreError, writeBatch } from 'firebase/firestore';
import type { User as AuthUser } from 'firebase/auth';
import type { UserProfile } from '@/lib/types';


export type { UserProfile };

export type SaveProfileResult = {
    success: boolean;
    isOffline: boolean;
    error?: any;
};

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
    if (!uid) return null;
    const docRef = doc(db, 'users', uid);
    try {
        const docSnap = await getDoc(docRef);
        return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } as UserProfile : null;
    } catch (error) {
        if (error instanceof FirestoreError && error.code === 'unavailable') {
            console.warn(`[Offline] Could not fetch profile for user ${uid}. Returning null.`);
            return null;
        }
        console.error(`[Firestore Error] Failed to get user profile for ${uid}:`, error);
        return null;
    }
}


export async function saveUserProfile(uid: string, profileData: Partial<UserProfile>): Promise<SaveProfileResult> {
    if (!uid) {
        return { success: false, isOffline: false, error: new Error("User ID is required.") };
    }
    const docRef = doc(db, 'users', uid);
    
    try {
        const isNewUser = !(await getDoc(docRef)).exists();

        const dataToSave: Partial<UserProfile> = {
            ...profileData,
            updatedAt: serverTimestamp(),
        };

        if (isNewUser) {
            dataToSave.createdAt = serverTimestamp();
            dataToSave.matchPoints = 500; // Award points to new users
        }

        await setDoc(docRef, dataToSave, { merge: true });

        return { success: true, isOffline: false };

    } catch (error) {
         if (error instanceof FirestoreError && error.code === 'unavailable') {
            console.warn(`[Offline] Profile for user ${uid} queued for saving.`);
            return { success: true, isOffline: true };
        }
        console.error(`[Firestore Error] Failed to save user profile for ${uid}:`, error);
        return { success: false, isOffline: false, error };
    }
}


export async function isProfileComplete(uid: string): Promise<boolean> {
    try {
        const profile = await getUserProfile(uid);
        return !!profile && profile.profileComplete === true;
    } catch (error) {
        console.error("Error checking profile completeness:", error);
        return false;
    }
}
