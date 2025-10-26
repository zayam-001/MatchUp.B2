
import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp, FirestoreError } from 'firebase/firestore';
import type { User as AuthUser } from 'firebase/auth';
import type { User as UserProfile } from '@/lib/types';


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
    const docRef = doc(db, 'users', uid);
    
    try {
        const docSnap = await getDoc(docRef).catch(error => {
            if (error instanceof FirestoreError && error.code === 'unavailable') {
                console.warn(`[Offline] Cannot read existing profile for user ${uid} before saving. Proceeding with optimistic write.`);
                return null;
            }
            throw error;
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
                zenixCoachEnabled: false,
                photoUrl: '',
            };

            const dataToSet: Partial<UserProfile> = {
                ...defaultData,
                ...profileData,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            };
            await setDoc(docRef, dataToSet);
        }
        return { success: true, isOffline: false };
    } catch (error) {
         if (error instanceof FirestoreError && error.code === 'unavailable') {
            console.warn(`[Offline] Could not save profile for user ${uid}. The changes will be synced later.`);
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
