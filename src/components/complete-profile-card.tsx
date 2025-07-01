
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
        if (authLoading) {
            setProfileComplete(null);
            return;
        }

        if (user) {
            getUserProfile(user.uid)
                .then(profile => {
                    setProfileComplete(!!profile);
                })
                .catch(error => {
                    console.error("Failed to check for user profile:", error);
                    setProfileComplete(false); // Assume incomplete on error to show the prompt
                });
        } else {
            setProfileComplete(true);
        }
    }, [user, authLoading]);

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
