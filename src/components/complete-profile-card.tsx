
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UserCheck } from 'lucide-react';
import { useAuth } from '@/context/auth-provider';
import { isProfileComplete as checkIsProfileComplete } from '@/services/user-service';
import { Skeleton } from './ui/skeleton';
import { CompleteProfileModal } from './complete-profile-modal';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { FirebaseError } from 'firebase/app';

export default function CompleteProfileCard() {
    const { user, loading: authLoading } = useAuth();
    const [isProfileComplete, setIsProfileComplete] = useState(true);
    const [profileCheckLoading, setProfileCheckLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const router = useRouter();
    const { toast } = useToast();

    useEffect(() => {
        if (authLoading) {
            setProfileCheckLoading(true);
            return;
        }
        if (!user) {
            setProfileCheckLoading(false);
            setIsProfileComplete(true); // No user, so card shouldn't show.
            return;
        }

        let isMounted = true;
        const checkProfile = async () => {
            if (!isMounted) return;
            setProfileCheckLoading(true);
            try {
                const complete = await checkIsProfileComplete(user.uid);
                if (isMounted) {
                    setIsProfileComplete(complete);
                }
            } catch (error) {
                if (isMounted) {
                    // This is the critical fix. Handle the offline error gracefully.
                    if (error instanceof FirebaseError && error.code === 'unavailable') {
                        console.log("Could not check profile completeness in card: client is offline. Assuming incomplete to be safe.");
                        setIsProfileComplete(false); // Assume incomplete so the card might show, but doesn't crash.
                    } else {
                        console.error("Error checking profile completeness in card:", error);
                        // In case of other errors, default to not showing the card.
                        setIsProfileComplete(true);
                    }
                }
            } finally {
                if (isMounted) {
                    setProfileCheckLoading(false);
                }
            }
        };

        checkProfile();

        return () => {
            isMounted = false;
        };

    }, [user, authLoading]);

    const handleProfileUpdate = () => {
        setIsProfileComplete(true);
        setIsModalOpen(false);
    };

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

    if (authLoading || profileCheckLoading) {
        return renderSkeleton();
    }
    
    if (!user || isProfileComplete) {
        return null;
    }
    
    return (
        <>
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
        </>
    );
}
