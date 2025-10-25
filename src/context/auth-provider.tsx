
'use client';

import * as React from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, isFirebaseConfigured, db } from '@/lib/firebase';
import { useRouter, usePathname } from 'next/navigation';
import { doc, onSnapshot } from 'firebase/firestore';
import type { UserProfileData } from '@/services/user-service';
import { FirebaseError } from 'firebase/app';

interface AuthContextType {
    user: User | null;
    userProfile: UserProfileData | null;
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
const PUBLIC_PAGES = ['/']; // Add other public pages if any
const isAuthPage = (pathname: string) => AUTH_PAGES.includes(pathname);
const isPublicPage = (pathname: string) => PUBLIC_PAGES.includes(pathname) || isAuthPage(pathname);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = React.useState<User | null>(null);
    const [userProfile, setUserProfile] = React.useState<UserProfileData | null>(null);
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
                // User is signed in, listen to profile changes
                const profileDocRef = doc(db, 'users', authUser.uid);
                const unsubProfile = onSnapshot(profileDocRef, (doc) => {
                    const profileData = doc.data() as UserProfileData;
                    setUserProfile(profileData);
                    
                    const isAuthenticating = isAuthPage(pathname);
                    const isOnboarding = pathname === '/onboarding';

                    if (profileData && !profileData.profileComplete && !isOnboarding) {
                        router.push('/onboarding');
                    } else if (profileData?.profileComplete && (isAuthenticating || isOnboarding)) {
                        router.push('/dashboard');
                    }
                    setLoading(false);
                }, (error) => {
                    if (error instanceof FirebaseError && error.code === 'unavailable') {
                         console.log("Could not fetch user profile: client is offline. App will continue with cached/no data.");
                    } else {
                        console.error("Error fetching user profile:", error);
                    }
                    // In case of error (including offline), don't block the app.
                    // The UI will handle the null userProfile state.
                    setLoading(false);
                });
                return unsubProfile;
            } else {
                // No user is signed in
                setUserProfile(null);
                if (!isPublicPage(pathname)) {
                    router.push('/');
                }
                setLoading(false);
            }
        });

        return () => unsubscribe();
    }, [pathname, router]);

    // By delaying the render of the loader until the client has mounted, we avoid hydration errors.
    const [isMounted, setIsMounted] = React.useState(false);
    React.useEffect(() => {
        setIsMounted(true);
    }, []);

    if (loading && isMounted) {
        return (
            <div className="flex h-screen w-screen items-center justify-center bg-background">
                <video
                    src="https://cdn-icons-mp4.flaticon.com/512/15114/15114995.mp4"
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="h-48 w-48"
                />
            </div>
        )
    }

    // While loading on the server, or before the client has mounted, render nothing to prevent mismatch.
    if(loading && !isMounted) {
        return null;
    }

    return (
        <AuthContext.Provider value={{ user, userProfile, loading }}>
            {children}
        </AuthContext.Provider>
    );
}
