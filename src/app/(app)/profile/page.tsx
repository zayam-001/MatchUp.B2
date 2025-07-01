
'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/context/auth-provider';
import { Skeleton } from '@/components/ui/skeleton';
import { BarChart2, Save, Loader2 } from "lucide-react";
import { updateProfile } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';

function ProfileSkeleton() {
    return (
         <div className="grid gap-8 md:grid-cols-3">
            <div className="md:col-span-1">
                <Card>
                    <CardHeader className="items-center text-center">
                        <Skeleton className="h-24 w-24 rounded-full mb-4" />
                        <Skeleton className="h-6 w-32" />
                        <Skeleton className="h-5 w-20 mt-2" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center gap-2">
                           <Skeleton className="h-5 w-5" />
                           <Skeleton className="h-4 w-40" />
                        </div>
                        <Skeleton className="h-10 w-full mt-4" />
                    </CardContent>
                </Card>
            </div>
            <div className="md:col-span-2 space-y-8">
                <Card>
                    <CardHeader>
                        <CardTitle className="font-headline">Your Information</CardTitle>
                        <CardDescription>Update your display name and skill level.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <Skeleton className="h-4 w-24 mb-2" />
                            <Skeleton className="h-10 w-full" />
                        </div>
                        <div>
                            <Skeleton className="h-4 w-24 mb-2" />
                            <Skeleton className="h-10 w-full" />
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}


export default function ProfilePage() {
    const { user, loading: authLoading } = useAuth();
    const { toast } = useToast();

    const [displayName, setDisplayName] = useState('');
    const [skillLevel, setSkillLevel] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (user) {
            setDisplayName(user.displayName || '');
            // Note: Skill level isn't stored in Firebase Auth by default.
            // This is a placeholder. Saving it requires a database like Firestore.
            setSkillLevel('Intermediate'); 
        }
    }, [user]);

    if (authLoading) return <ProfileSkeleton />;
    if (!user) return <p>Please log in to view your profile.</p>;

    const handleSaveChanges = async () => {
        if (!user) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'You must be logged in to save changes.',
            });
            return;
        }

        if (displayName.trim().length < 2) {
             toast({
                variant: 'destructive',
                title: 'Invalid Name',
                description: 'Display name must be at least 2 characters.',
            });
            return;
        }

        setIsSaving(true);
        try {
            await updateProfile(user, { displayName });
            await user.reload(); // This re-fetches user data and triggers a UI update via AuthProvider
            toast({
                title: 'Profile Updated',
                description: 'Your display name has been saved.',
            });
        } catch (error: any) {
            console.error("Profile update error:", error);
            toast({
                variant: 'destructive',
                title: 'Save Failed',
                description: 'Could not update your profile. Please try again.',
            });
        } finally {
            setIsSaving(false);
        }
    };

    const fallbackLetter = user.displayName ? user.displayName.charAt(0).toUpperCase() : (user.email ? user.email.charAt(0).toUpperCase() : 'U');

    return (
        <div className="space-y-8">
             <h1 className="text-3xl font-bold font-headline">My Profile</h1>
            <div className="grid gap-8 md:grid-cols-3">
                <div className="md:col-span-1">
                    <Card>
                        <CardHeader className="items-center text-center">
                            <Avatar className="h-24 w-24 mb-4">
                                {user.photoURL && <AvatarImage src={user.photoURL} alt={user.displayName || 'User'} />}
                                <AvatarFallback className="text-3xl">{fallbackLetter}</AvatarFallback>
                            </Avatar>
                            <CardTitle className="font-headline">{user.displayName || "New User"}</CardTitle>
                             <CardDescription className="text-muted-foreground">
                                {user.email}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="text-sm space-y-3">
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <BarChart2 className="h-4 w-4" />
                                <span>Joined 0 matches</span>
                            </div>
                        </CardContent>
                    </Card>
                </div>
                <div className="md:col-span-2 space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle className="font-headline">Edit Profile</CardTitle>
                            <CardDescription>Set your preferred display name and skill level.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <Label htmlFor="displayName">Display Name</Label>
                                <Input 
                                    id="displayName" 
                                    value={displayName} 
                                    onChange={(e) => setDisplayName(e.target.value)}
                                    disabled={isSaving}
                                />
                            </div>
                             <div>
                                <Label htmlFor="skillLevel">Skill Level</Label>
                                <Select
                                    value={skillLevel}
                                    onValueChange={setSkillLevel}
                                    disabled={isSaving}
                                >
                                    <SelectTrigger id="skillLevel">
                                        <SelectValue placeholder="Select your skill level" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Beginner">Beginner</SelectItem>
                                        <SelectItem value="Intermediate">Intermediate</SelectItem>
                                        <SelectItem value="Advanced">Advanced</SelectItem>
                                        <SelectItem value="Pro">Pro</SelectItem>
                                        <SelectItem value="National">National</SelectItem>
                                    </SelectContent>
                                </Select>
                                 <p className="text-xs text-muted-foreground mt-2">Note: Skill level saving is not yet implemented and requires a database.</p>
                             </div>
                             <Button onClick={handleSaveChanges} disabled={isSaving}>
                                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                                {isSaving ? 'Saving...' : 'Save Changes'}
                             </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
