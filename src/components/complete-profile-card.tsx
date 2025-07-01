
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
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Don't run the check until auth is ready and we have a user.
        if (authLoading || !user) {
            setLoading(false);
            return;
        }

        let isMounted = true;
        setLoading(true);

        getUserProfile(user.uid)
            .then(profile => {
                if (isMounted) {
                    setIsProfileComplete(!!profile);
                }
            })
            .catch(error => {
                // If there's any error (e.g., offline), we assume the profile is not complete
                // to be safe and show the prompt.
                console.error("Failed to check for user profile:", error);
                if (isMounted) {
                    setIsProfileComplete(false);
                }
            })
            .finally(() => {
                if (isMounted) {
                    setLoading(false);
                }
            });

        return () => {
            isMounted = false;
        };

    }, [user, authLoading]);

    if (authLoading || loading) {
        // Show a skeleton while auth is resolving or we are fetching the profile
        return (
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
    }
    
    // If we're done loading and the user exists but the profile is not complete, show the card.
    if (user && !isProfileComplete) {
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

    // Otherwise, show nothing (user is not logged in, or profile is complete)
    return null;
}
