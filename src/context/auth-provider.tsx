
'use client';

import * as React from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, isFirebaseConfigured, db } from '@/lib/firebase';
import { useRouter, usePathname } from 'next/navigation';
import { doc, onSnapshot } from 'firebase/firestore';
import type { UserProfileData } from '@/services/user-service';
import { FirebaseError } from 'firebase/app';
import { MatchUpLogo } from '@/components/matchup-logo';
import AppLayout from '@/app/(app)/layout';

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
const PUBLIC_PAGES = ['/'];
const isAuthPage = (pathname: string) => AUTH_PAGES.includes(pathname);
const isPublicPage = (pathname: string) => PUBLIC_PAGES.includes(pathname);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = React.useState<User | null>(null);
    const [userProfile, setUserProfile] = React.useState<UserProfileData | null>(null);
    const [loading, setLoading] = React.useState(true);
    const router = useRouter();
    const pathname = usePathname();

    React.useEffect(() => {
        if (!isFirebaseConfigured) {
            if (!isPublicPage(pathname) && !isAuthPage(pathname)) {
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
                         console.log("Could not fetch user profile: client is offline.");
                    } else {
                        console.error("Error fetching user profile:", error);
                    }
                    setLoading(false);
                });
                return unsubProfile;
            } else {
                setUserProfile(null);
                if (!isPublicPage(pathname) && !isAuthPage(pathname)) {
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
                <MatchUpLogo />
            </div>
        )
    }

    const isAppPage = !isPublicPage(pathname) && !isAuthPage(pathname);

    return (
        <AuthContext.Provider value={{ user, userProfile, loading }}>
            {isAppPage ? <AppLayout>{children}</AppLayout> : children}
        </AuthContext.Provider>
    );
}
