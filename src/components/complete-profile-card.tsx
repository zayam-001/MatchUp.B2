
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
                    // This component loads on the dashboard, so an error here is less critical.
                    // We can assume the profile is incomplete and let the user proceed.
                    // The profile page itself has more robust error handling.
                    setIsProfileComplete(false); 
                    if (error instanceof FirebaseError && error.code === 'unavailable') {
                        // This is the "client is offline" error. We can safely ignore it here.
                        console.log("Could not check profile completeness: client is offline.");
                    } else {
                        // For other errors, log them for debugging.
                        console.error("Error checking profile completeness in card:", error);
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

    }, [user, authLoading, toast]);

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
                    <Button onClick={() => setIsModalOpen(true)}>Complete Profile</Button>
                </CardContent>
            </Card>

            <CompleteProfileModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onProfileUpdate={handleProfileUpdate}
            />
        </>
    );
}
