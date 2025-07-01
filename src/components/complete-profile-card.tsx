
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
    const [profileComplete, setProfileComplete] = useState<boolean | null>(null);

    useEffect(() => {
        // Don't do anything until auth state is resolved
        if (authLoading) {
            setProfileComplete(null);
            return;
        }

        if (user) {
            // Check if a user profile document exists in Firestore
            getUserProfile(user.uid).then(profile => {
                // A profile is considered "incomplete" if it doesn't exist in the database.
                // The profile page itself enforces that all fields are filled out on first save.
                setProfileComplete(!!profile);
            });
        } else {
            // If there's no user, no need to show the card.
            setProfileComplete(true);
        }
    }, [user, authLoading]);

    // Don't render anything while we are checking, or if the profile is complete.
    if (profileComplete === null || profileComplete === true) {
        return null;
    }

    return (
        <Card className="bg-primary-foreground border-primary/50">
            <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                <div className="bg-primary/10 p-3 rounded-full">
                    <UserCheck className="h-6 w-6 text-primary" />
                </div>
                <div>
                    <CardTitle className="font-headline text-lg">Complete Your Profile</CardTitle>
                    <CardDescription>
                        Set your display name and skill level to get better match recommendations.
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

    
