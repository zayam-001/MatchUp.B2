
'use client';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-provider';
import { useEffect } from 'react';

export default function AppRootPage() {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading) {
            if (user) {
                router.push('/dashboard');
            } else {
                router.push('/');
            }
        }
    }, [user, loading, router]);

    // Render a loading state or nothing while checking auth
    return null;
}
