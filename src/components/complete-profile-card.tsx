
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UserCheck } from 'lucide-react';
import { useAuth } from '@/context/auth-provider';
import { Skeleton } from './ui/skeleton';
import { useRouter } from 'next/navigation';

export default function CompleteProfileCard() {
    const { user, userProfile, loading: authLoading } = useAuth();
    const router = useRouter();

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

    if (authLoading) {
        return renderSkeleton();
    }
    
    // Use the profile status from the AuthContext instead of fetching it again.
    if (!user || (userProfile && userProfile.profileComplete)) {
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
                        Your profile is incomplete. Please provide all necessary details to continue.
                    </CardDescription>
                </div>
            </CardHeader>
            <CardContent>
                <Button onClick={() => router.push('/onboarding')}>Complete Profile</Button>
            </CardContent>
        </Card>
    );
}
