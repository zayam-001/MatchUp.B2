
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

const ADMIN_EMAIL = "Admin@matchupwellness.com";
const AUTH_PAGES = ['/login', '/signup'];
const PUBLIC_PAGES = ['/'];
const isAuthPage = (pathname: string) => AUTH_PAGES.includes(pathname);
const isPublicPage = (pathname: string) => PUBLIC_PAGES.includes(pathname) || isAuthPage(pathname);
const isAdminPage = (pathname: string) => pathname.startsWith('/admin');

const SUPPRESSED_ERRORS = ['ResizeObserver loop limit exceeded', 'MetaMask'];

// Suppress specific console errors from appearing in the development console.
// This is placed at the module level to run as early as possible.
if (typeof window !== 'undefined') {
    const originalError = console.error;
    console.error = (...args) => {
        if (typeof args[0] === 'string' && SUPPRESSED_ERRORS.some((err) => args[0].includes(err))) {
            return;
        }
        originalError(...args);
    };
}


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

                // Handle Admin User
                if (authUser.email === ADMIN_EMAIL) {
                    setUserProfile({ email: ADMIN_EMAIL, profileComplete: true, id: authUser.uid, uid: authUser.uid });
                     if (!isAdminPage(pathname)) {
                        router.push('/admin/dashboard');
                    }
                    setLoading(false);
                    return; // End execution for admin
                }

                // Handle Regular Users
                const profileDocRef = doc(db, 'users', authUser.uid);
                const unsubProfile = onSnapshot(profileDocRef, (doc) => {
                    if (doc.exists()) {
                        const profileData = { id: doc.id, ...doc.data() } as UserProfile;
                        setUserProfile(profileData);

                        if (profileData.profileComplete) {
                            if (isAuthPage(pathname) || pathname === '/onboarding' || pathname === '/') {
                                router.push('/dashboard');
                            }
                        } else {
                            if (pathname !== '/onboarding') {
                                router.push('/onboarding');
                            }
                        }
                    } else {
                         // New user or profile doesn't exist yet
                        if (pathname !== '/onboarding') {
                            router.push('/onboarding');
                        }
                    }
                     if (loading) setLoading(false);
                }, (error) => {
                    console.error("Error with profile snapshot:", error);
                    setLoading(false);
                });
                
                return () => unsubProfile();

            } else {
                // No user is logged in
                setUser(null);
                setUserProfile(null);
                if (!isPublicPage(pathname) && !isAdminPage(pathname)) {
                    router.push('/');
                }
                setLoading(false);
            }
        });

        return () => unsubscribeAuth();
    }, [pathname, router]); // Keep router and pathname as dependencies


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
