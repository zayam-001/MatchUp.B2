
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UserCheck } from 'lucide-react';
import { useAuth } from '@/context/auth-provider';

export default function CompleteProfileCard() {
    const { user, loading } = useAuth();
    const [profileComplete, setProfileComplete] = useState(true);

    useEffect(() => {
        // We need to wait for auth to load before checking localStorage
        if (loading) {
            return;
        }

        if (user) {
            const savedProfile = localStorage.getItem(`userProfile_${user.uid}`);
            // If there's no saved profile, it's incomplete.
            setProfileComplete(!!savedProfile);
        } else {
            // If there's no user, no need to show the card.
            setProfileComplete(true);
        }
    }, [user, loading]);

    // Don't render the card if the profile is complete or we are still checking.
    if (profileComplete) {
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

    