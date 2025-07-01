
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
import { BarChart2, Save, Loader2, Pencil } from "lucide-react";
import { updateProfile } from 'firebase/auth';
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
    const [isEditing, setIsEditing] = useState(false);
    const [skillLevelLocked, setSkillLevelLocked] = useState(false);

    useEffect(() => {
        if (user) {
            const hasProfile = !!user.displayName;
            setDisplayName(user.displayName || '');
            // This is a placeholder. A real implementation would fetch this from a database.
            setSkillLevel('Intermediate'); 
            setIsEditing(!hasProfile); // New users start in edit mode.
            setSkillLevelLocked(hasProfile); // Existing users have their skill level locked.
        }
    }, [user]);


    if (authLoading) return <ProfileSkeleton />;
    if (!user) return <p>Please log in to view your profile.</p>;

    const handleSaveChanges = async () => {
        if (!user) {
            toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to save changes.' });
            return;
        }
        if (displayName.trim().length < 2) {
             toast({ variant: 'destructive', title: 'Invalid Name', description: 'Display name must be at least 2 characters.' });
            return;
        }

        setIsSaving(true);
        try {
            await updateProfile(user, { displayName });
            // In a real app, you'd also save the skillLevel to your database here.
            await user.reload();
            toast({ title: 'Profile Updated', description: 'Your changes have been saved.' });
            setIsEditing(false);
            setSkillLevelLocked(true); // Lock skill level after first save.
        } catch (error: any) {
            console.error("Profile update error:", error);
            toast({ variant: 'destructive', title: 'Save Failed', description: 'Could not update your profile. Please try again.' });
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancelEdit = () => {
        if (user) {
            setDisplayName(user.displayName || '');
            setSkillLevel('Intermediate'); // Reset to original/default
        }
        setIsEditing(false);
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
                            <div className="flex justify-between items-start">
                                <div>
                                    <CardTitle className="font-headline">Your Information</CardTitle>
                                    <CardDescription>
                                        {isEditing ? 'Update your display name and skill level.' : 'Your personal details.'}
                                    </CardDescription>
                                </div>
                                {!isEditing && user.displayName && (
                                     <Button variant="ghost" size="icon" onClick={() => setIsEditing(true)}>
                                        <Pencil className="h-5 w-5" />
                                        <span className="sr-only">Edit Profile</span>
                                    </Button>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <Label htmlFor="displayName">Display Name</Label>
                                <Input 
                                    id="displayName" 
                                    value={displayName} 
                                    onChange={(e) => setDisplayName(e.target.value)}
                                    disabled={!isEditing || isSaving}
                                />
                            </div>
                             <div>
                                <Label htmlFor="skillLevel">Skill Level</Label>
                                <Select
                                    value={skillLevel}
                                    onValueChange={setSkillLevel}
                                    disabled={!isEditing || skillLevelLocked || isSaving}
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
                                {isEditing && (
                                     <p className="text-xs text-muted-foreground mt-2">
                                        {skillLevelLocked 
                                            ? "Skill level cannot be changed after being set."
                                            : "Choose carefully. Your skill level can only be set once."
                                        }
                                     </p>
                                )}
                             </div>
                             {isEditing && (
                                <div className="flex items-center gap-2 pt-2">
                                     <Button onClick={handleSaveChanges} disabled={isSaving}>
                                        {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                                        {isSaving ? 'Saving...' : 'Save Changes'}
                                     </Button>
                                     {!!user.displayName && (
                                         <Button variant="outline" onClick={handleCancelEdit} disabled={isSaving}>
                                            Cancel
                                        </Button>
                                     )}
                                </div>
                             )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
