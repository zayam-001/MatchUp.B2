
'use client';

import * as React from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, isFirebaseConfigured, db } from '@/lib/firebase';
import { useRouter, usePathname } from 'next/navigation';
import { doc, onSnapshot, getDoc } from 'firebase/firestore';
import type { UserProfile } from '@/lib/types';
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
            setLoading(false);
            if (!isPublicPage(pathname)) {
                router.push('/login');
            }
            return;
        }

        const unsubscribeAuth = onAuthStateChanged(auth, async (authUser) => {
            if (authUser) {
                setUser(authUser);
                const profileDocRef = doc(db, 'users', authUser.uid);
                
                // Fetch profile once to decide where to route
                try {
                    const profileSnap = await getDoc(profileDocRef);
                    const profileData = profileSnap.exists() ? { id: profileSnap.id, ...profileSnap.data() } as UserProfile : null;
                    setUserProfile(profileData);

                    if (profileData?.profileComplete) {
                        // If profile is complete, go to dashboard if on an auth/onboarding page
                        if (isAuthPage(pathname) || pathname === '/onboarding' || pathname === '/') {
                            router.push('/dashboard');
                        }
                    } else {
                        // If profile is NOT complete, force user to onboarding
                        if (pathname !== '/onboarding') {
                            router.push('/onboarding');
                        }
                    }
                } catch (error) {
                    console.error("Error fetching user profile for routing:", error);
                    // If there's an error, default to dashboard, assuming they are logged in
                    if (isPublicPage(pathname)) {
                         router.push('/dashboard');
                    }
                }

                // Start listening for real-time profile updates separately
                const unsubscribeProfile = onSnapshot(profileDocRef, (doc) => {
                    if (doc.exists()) {
                        setUserProfile({ id: doc.id, ...doc.data() } as UserProfile);
                    }
                });
                
                setLoading(false);
                return unsubscribeProfile;
                
            } else {
                // No user is logged in
                setUser(null);
                setUserProfile(null);
                if (!isPublicPage(pathname)) {
                    router.push('/'); // Redirect to landing page
                }
                setLoading(false);
            }
        });

        return () => unsubscribeAuth();
    }, []); // Removed dependencies to run only once on mount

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
