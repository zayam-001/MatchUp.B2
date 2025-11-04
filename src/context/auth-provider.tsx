
'use client';

import * as React from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, isFirebaseConfigured, db } from '@/lib/firebase';
import { useRouter, usePathname } from 'next/navigation';
import { doc, onSnapshot, FirestoreError } from 'firebase/firestore';
import type { UserProfile } from '@/lib/types';
import { FirebaseError } from 'firebase/app';
import { Loader2 } from 'lucide-react';

interface AuthContextType {
    user: User | null;
    userProfile: UserProfile | null;
    loading: boolean;
}

const AuthContext = React.createContext<AuthContextType>({
    user: null,
    userProfile: null,
    loading: true,
});

export function useAuth() {
    return React.useContext(AuthContext);
}

const AUTH_PAGES = ['/login', '/signup'];
const PUBLIC_PAGES = ['/'];
const isAuthPage = (pathname: string) => AUTH_PAGES.includes(pathname);
const isPublicPage = (pathname: string) => PUBLIC_PAGES.includes(pathname) || isAuthPage(pathname);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = React.useState<User | null>(null);
    const [userProfile, setUserProfile] = React.useState<UserProfile | null>(null);
    const [loading, setLoading] = React.useState(true);
    const router = useRouter();
    const pathname = usePathname();

    React.useEffect(() => {
        if (!isFirebaseConfigured) {
            if (!isPublicPage(pathname)) {
                router.push('/login');
            }
            setLoading(false);
            return;
        }

        const unsubscribe = onAuthStateChanged(auth, (authUser) => {
            setUser(authUser);
            if (authUser) {
                const profileDocRef = doc(db, 'users', authUser.uid);
                const unsubProfile = onSnapshot(profileDocRef, (doc) => {
                    const profileExists = doc.exists();
                    const profileData = profileExists ? (doc.data() as UserProfile) : null;
                    setUserProfile(profileExists ? { id: doc.id, ...profileData } as UserProfile : null);
                    
                    const isAuthenticating = isAuthPage(pathname);
                    const isOnboarding = pathname === '/onboarding';

                    // This check is crucial. We only consider loading complete when we have a definitive answer
                    // about the user's profile state (either it exists or it doesn't).
                    const isProfileStateKnown = profileExists || !auth.currentUser;

                    if (isProfileStateKnown) {
                        if (profileData && !profileData.profileComplete && !isOnboarding) {
                            router.push('/onboarding');
                        } else if (profileData?.profileComplete && (isAuthenticating || isOnboarding)) {
                            router.push('/dashboard');
                        }
                        setLoading(false);
                    }
                }, (error) => {
                    if (error instanceof FirestoreError && error.code === 'unavailable') {
                         console.warn("[Offline] Could not fetch user profile. App will continue with cached/no data.");
                         // If offline, we can't know profile state for sure, but we must stop loading to show the app.
                         // The app's components must handle the userProfile being null.
                    } else {
                        console.error("Error fetching user profile:", error);
                    }
                    setLoading(false); // Stop loading even on error to prevent infinite spinners.
                });
                return unsubProfile;
            } else {
                setUserProfile(null);
                if (!isPublicPage(pathname)) {
                    router.push('/');
                }
                setLoading(false);
            }
        });

        return () => unsubscribe();
    }, [pathname, router]);

    if (loading) {
        return (
            <div className="flex h-screen w-screen items-center justify-center bg-background">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        )
    }

    return (
        <AuthContext.Provider value={{ user, userProfile, loading }}>
            {children}
        </AuthContext.Provider>
    );
}
