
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

export default function CompleteProfileCard() {
    const { user, loading: authLoading } = useAuth();
    const [isProfileComplete, setIsProfileComplete] = useState(true);
    const [profileCheckLoading, setProfileCheckLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const router = useRouter();


    useEffect(() => {
        if (authLoading || !user) {
            setProfileCheckLoading(authLoading);
            return;
        }

        let isMounted = true;
        setProfileCheckLoading(true);

        checkIsProfileComplete(user.uid)
            .then(complete => {
                if (isMounted) {
                    setIsProfileComplete(complete);
                    if(!complete && window.location.pathname === '/profile') {
                       router.push('/onboarding');
                    }
                }
            })
            .catch(() => {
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

    }, [user, authLoading, router]);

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
                    <Button onClick={() => setIsModalOpen(true)}>Go to Profile</Button>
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
