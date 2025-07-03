
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UserCheck } from 'lucide-react';
import { useAuth } from '@/context/auth-provider';
import { getUserProfile } from '@/services/user-service';
import { Skeleton } from './ui/skeleton';

export default function CompleteProfileCard() {
    const { user, loading: authLoading } = useAuth();
    const [isProfileComplete, setIsProfileComplete] = useState(false);
    const [profileCheckLoading, setProfileCheckLoading] = useState(true);

    useEffect(() => {
        // Don't run the check until auth is ready and we have a user.
        if (authLoading || !user) {
            return;
        }

        let isMounted = true;
        setProfileCheckLoading(true);

        getUserProfile(user.uid)
            .then(profile => {
                if (isMounted) {
                    // Profile is considered complete if the document exists in Firestore.
                    setIsProfileComplete(!!profile);
                }
            })
            .catch(() => {
                // If there's any error (e.g., offline), we assume the profile is not complete
                // to be safe and show the prompt. This is a handled state, not an error to log.
                if (isMounted) {
                    setIsProfileComplete(false);
                }
            })
            .finally(() => {
                if (isMounted) {
                    setProfileCheckLoading(false);
                }
            });

        return () => {
            isMounted = false;
        };

    }, [user, authLoading]);

    const renderSkeleton = () => (
        <Card>
            <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="space-y-2">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-4 w-64" />
                </div>
            </CardHeader>
            <CardContent>
                <Skeleton className="h-10 w-32" />
            </CardContent>
        </Card>
    );

    // 1. Wait for authentication to resolve.
    if (authLoading) {
        return renderSkeleton();
    }
    
    // 2. If no user is logged in, there's nothing to show.
    if (!user) {
        return null;
    }

    // 3. If we have a user, but we're still checking their profile status, show skeleton.
    if (profileCheckLoading) {
        return renderSkeleton();
    }
    
    // 4. If we're done checking and the profile is incomplete, show the card.
    if (!isProfileComplete) {
        return (
            <Card className="bg-primary-foreground border-primary/50">
                <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                    <div className="bg-primary/10 p-3 rounded-full">
                        <UserCheck className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                        <CardTitle className="font-headline text-lg">Complete Your Profile</CardTitle>
                        <CardDescription>
                            Your profile is incomplete. Please provide all necessary details to continue.
                        </CardDescription>
                    </div>
                </CardHeader>
                <CardContent>
                    <Button asChild>
                        <Link href="/profile">Go to Profile</Link>
                    </Button>
                </CardContent>
            </Card>
        );
    }

    // 5. Otherwise, profile is complete, show nothing
    return null;
}
