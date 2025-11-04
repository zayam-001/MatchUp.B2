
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
        // Optimistically write the main profile data.
        // `set` with `merge` will create or update the document as needed.
        // This is queued automatically by the SDK when offline.
        await setDoc(docRef, { 
            ...profileData,
            updatedAt: serverTimestamp() 
        }, { merge: true });

        // After the main write is queued, try to get the document to see if it's new.
        // This part is non-critical and can fail gracefully if offline.
        try {
            const docSnap = await getDoc(docRef);
            if (docSnap.exists() && !docSnap.data().createdAt) {
                // If the document exists but has no `createdAt`, it's a new profile.
                // Queue an update to add the `createdAt` timestamp.
                await updateDoc(docRef, { createdAt: serverTimestamp() });
            }
        } catch (getDocError) {
             if (getDocError instanceof FirestoreError && getDocError.code === 'unavailable') {
                // This is expected offline. The `createdAt` field might not be set immediately,
                // but the main user document is queued for creation. This is an acceptable tradeoff.
                console.warn('[Offline] Could not check for new profile to set `createdAt`. This will sync later.');
            } else {
                // Log other, unexpected errors during the getDoc phase.
                console.error('[Firestore Error] Failed during post-save check:', getDocError);
            }
        }

        return { success: true, isOffline: false };

    } catch (error) {
         if (error instanceof FirestoreError && error.code === 'unavailable') {
            // The initial `setDoc` was queued by the SDK.
            console.warn(`[Offline] Profile for user ${uid} queued for saving.`);
            return { success: true, isOffline: true };
        }
        // A non-offline error occurred during the primary `setDoc` write.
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
