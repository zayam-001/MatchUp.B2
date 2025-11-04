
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
    if (!uid) {
        return { success: false, isOffline: false, error: new Error("User ID is required.") };
    }
    const docRef = doc(db, 'users', uid);
    
    try {
        const dataToSave = {
            ...profileData,
            updatedAt: serverTimestamp(),
        };

        // Use set with merge:true to create or update the document.
        // This is more resilient to offline scenarios than get/then/update.
        await setDoc(docRef, dataToSave, { merge: true });

        // Check if this was a new document creation and add createdAt if so
        // This check happens after the fact, so it's less critical if offline
        const docSnap = await getDoc(docRef).catch(() => null);
        if (docSnap && !docSnap.data()?.createdAt) {
             await updateDoc(docRef, { createdAt: serverTimestamp() });
        }

        return { success: true, isOffline: false };

    } catch (error) {
         if (error instanceof FirestoreError && error.code === 'unavailable') {
            console.warn(`[Offline] Profile for user ${uid} queued for saving.`);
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

