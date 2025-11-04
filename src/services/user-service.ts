
import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp, FirestoreError } from 'firebase/firestore';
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
            // In an offline scenario, we return null to allow the UI to handle it,
            // rather than crashing the application.
            return null;
        }
        console.error(`[Firestore Error] Failed to get user profile for ${uid}:`, error);
        // For other errors, we also prevent a crash.
        return null;
    }
}


export async function saveUserProfile(uid: string, profileData: Partial<UserProfile>): Promise<SaveProfileResult> {
    const docRef = doc(db, 'users', uid);
    
    try {
        const docSnap = await getDoc(docRef).catch(error => {
            // This specific catch handles offline during the pre-save check.
            if (error instanceof FirestoreError && error.code === 'unavailable') {
                console.warn(`[Offline] Cannot read existing profile for user ${uid} before saving. Proceeding with optimistic write.`);
                return null; // Proceed as if the doc doesn't exist, setDoc will handle it.
            }
            throw error; // Re-throw other errors.
        });

        if (docSnap && docSnap.exists()) {
            const dataToUpdate = {
                ...profileData,
                updatedAt: serverTimestamp(),
            };
            await updateDoc(docRef, dataToUpdate);
        } else {
            const defaultData: Partial<UserProfile> = {
                displayName: '',
                email: '',
                gender: '',
                overallSkillLevel: 'Beginner',
                city: '',
                profileComplete: false,
                photoUrl: '',
            };

            const dataToSet: Partial<UserProfile> = {
                ...defaultData,
                ...profileData,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
                uid: uid,
            };
            await setDoc(docRef, dataToSet);
        }
        return { success: true, isOffline: false };
    } catch (error) {
         if (error instanceof FirestoreError && error.code === 'unavailable') {
            console.warn(`[Offline] Could not save profile for user ${uid}. The changes will be synced later.`);
            // When offline, Firestore SDK queues the write. We treat this as a success for the user.
            return { success: true, isOffline: true };
        }
        console.error(`[Firestore Error] Failed to save user profile for ${uid}:`, error);
        return { success: false, isOffline: false, error };
    }
}


export async function isProfileComplete(uid: string): Promise<boolean> {
    try {
        const profile = await getUserProfile(uid);
        // If offline, profile might be null. Treat as incomplete to be safe.
        return !!profile && profile.profileComplete === true;
    } catch (error) {
        console.error("Error checking profile completeness:", error);
        return false;
    }
}

