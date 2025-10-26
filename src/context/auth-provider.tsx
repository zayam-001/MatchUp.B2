
'use client';

import * as React from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, isFirebaseConfigured, db } from '@/lib/firebase';
import { useRouter, usePathname } from 'next/navigation';
import { doc, onSnapshot } from 'firebase/firestore';
import type { UserProfile } from '@/lib/types';
import { FirebaseError } from 'firebase/app';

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
                    if (doc.exists()) {
                        const profileData = doc.data() as UserProfile;
                        setUserProfile({ id: doc.id, ...profileData});
                        
                        const isAuthenticating = isAuthPage(pathname);
                        const isOnboarding = pathname === '/onboarding';

                        if (profileData && !profileData.profileComplete && !isOnboarding) {
                            router.push('/onboarding');
                        } else if (profileData?.profileComplete && (isAuthenticating || isOnboarding)) {
                            router.push('/dashboard');
                        }
                    } else {
                        // Profile doesn't exist yet, probably a new user.
                        // Let the onboarding or signup flow handle profile creation.
                         if (pathname !== '/onboarding') {
                            router.push('/onboarding');
                        }
                    }
                    setLoading(false);
                }, (error) => {
                    if (error instanceof FirebaseError && error.code === 'unavailable') {
                         console.warn("[Offline] Could not fetch user profile. App will continue with cached/no data.");
                    } else {
                        console.error("Error fetching user profile:", error);
                    }
                    setLoading(false);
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

    if(loading && !isMounted) {
        return null;
    }

    return (
        <AuthContext.Provider value={{ user, userProfile, loading }}>
            {children}
        </AuthContext.Provider>
    );
}
