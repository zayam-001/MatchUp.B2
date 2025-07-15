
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

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    return (
        <AuthContext.Provider value={{ user, userProfile, loading }}>
            {children}
        </AuthContext.Provider>
    );
}

function Loader2(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
  )
}
