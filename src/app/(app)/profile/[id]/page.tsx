
'use client';

import * as React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Loader2 } from "lucide-react";
import { getUserProfile, type UserProfileData } from '@/services/user-service';

function ProfileSkeleton() {
    return (
         <div className="space-y-8">
            <Skeleton className="h-8 w-48" />
            <div className="grid gap-8 md:grid-cols-3">
                <div className="md:col-span-1 space-y-8">
                    <Card>
                        <CardHeader className="items-center text-center">
                            <Skeleton className="h-24 w-24 rounded-full mb-4" />
                            <Skeleton className="h-6 w-32" />
                            <Skeleton className="h-5 w-20 mt-2" />
                        </CardHeader>
                        <CardContent className="space-y-4">
                           <Skeleton className="h-4 w-full" />
                           <Skeleton className="h-4 w-full" />
                        </CardContent>
                    </Card>
                </div>
                <div className="md:col-span-2 space-y-8">
                    <Card>
                        <CardHeader>
                            <Skeleton className="h-6 w-40" />
                            <Skeleton className="h-5 w-64 mt-2" />
                        </CardHeader>
                        <CardContent className="space-y-4">
                             <Skeleton className="h-10 w-full" />
                             <Skeleton className="h-10 w-full" />
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}

export default function PublicProfilePage() {
    const params = useParams();
    const router = useRouter();
    const { toast } = useToast();
    const userId = params.id as string;

    const [profile, setProfile] = React.useState<UserProfileData | null>(null);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        if (userId) {
            getUserProfile(userId)
                .then(userProfile => {
                    if (userProfile) {
                        setProfile(userProfile);
                    } else {
                        toast({ variant: 'destructive', title: 'User not found' });
                    }
                })
                .catch(error => {
                    console.error("Error fetching profile:", error);
                    toast({ variant: 'destructive', title: 'Error', description: 'Could not load user profile.' });
                })
                .finally(() => setLoading(false));
        }
    }, [userId, toast]);

    if (loading) {
        return <ProfileSkeleton />;
    }

    if (!profile) {
        return (
            <div className="text-center py-16">
                <h3 className="text-lg font-semibold">User Profile Not Found</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                    The user you are looking for does not exist or has been deleted.
                </p>
                <Button onClick={() => router.back()} className="mt-6">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Go Back
                </Button>
            </div>
        );
    }
    
    const fallbackLetter = profile.displayName ? profile.displayName.charAt(0).toUpperCase() : (profile.email ? profile.email.charAt(0).toUpperCase() : 'U');

    return (
        <div className="space-y-8">
            <div className="flex items-center gap-4">
                 <Button variant="outline" size="icon" onClick={() => router.back()}><ArrowLeft className="h-4 w-4" /></Button>
                 <h1 className="text-3xl font-bold font-headline">{profile.displayName}'s Profile</h1>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
                <div className="md:col-span-1 space-y-8">
                    <Card>
                        <CardHeader className="items-center text-center">
                            <Avatar className="h-24 w-24 mb-4">
                                <AvatarFallback className="text-3xl">{fallbackLetter}</AvatarFallback>
                            </Avatar>
                            <CardTitle className="font-headline">{profile.displayName || "User"}</CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm space-y-3">
                            <p><span className="font-semibold text-muted-foreground">Gender:</span> {profile.gender || 'Not Set'}</p>
                            <p><span className="font-semibold text-muted-foreground">Overall Skill:</span> {profile.skillLevel || 'Not Set'}</p>
                             <p><span className="font-semibold text-muted-foreground">City:</span> {profile.city || 'Not Set'}</p>
                        </CardContent>
                    </Card>
                </div>
                <div className="md:col-span-2 space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle className="font-headline">Sports Played</CardTitle>
                            <CardDescription>A look at the sports this player enjoys.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {(profile.sportsPlayed && profile.sportsPlayed.length > 0) ? (
                                profile.sportsPlayed.map(sport => (
                                    <div key={sport.name} className="border p-3 rounded-md bg-secondary/50">
                                        <h4 className="font-semibold">{sport.name}</h4>
                                        <p className="text-sm text-muted-foreground">Skill: {sport.level}</p>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-muted-foreground">This player hasn't specified any sports yet.</p>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
