

'use client';

import * as React from 'react';
import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/context/auth-provider';
import { Skeleton } from '@/components/ui/skeleton';
import { Save, Loader2, Pencil, MapPin, Check, UserCheck, X, Star, Phone, Trophy } from "lucide-react";
import { updateEmail } from 'firebase/auth';
import { FirebaseError } from 'firebase/app';
import { useToast } from '@/hooks/use-toast';
import { CITIES } from '@/lib/location-data';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { getUserProfile, saveUserProfile, type UserProfile } from '@/services/user-service';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';

function ProfileSkeleton() {
    return (
         <div className="grid gap-8 md:grid-cols-3">
            <div className="md:col-span-1 space-y-8">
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

function IncompleteProfileLock() {
  const router = useRouter();
  return (
      <div className="absolute inset-0 bg-background/90 backdrop-blur-sm flex flex-col items-center justify-center z-20 rounded-lg p-4 text-center">
        <div className="bg-primary/10 p-4 rounded-full mb-4">
            <UserCheck className="h-8 w-8 text-primary" />
        </div>
        <h3 className="text-xl font-bold font-headline mb-2">Your Profile is Incomplete</h3>
        <p className="text-muted-foreground mb-6 max-w-sm">
            Please finish the onboarding process to view and edit your full profile.
        </p>
        <Button onClick={() => router.push('/onboarding')}>Complete Profile</Button>
      </div>
  )
}


export default function ProfilePage() {
    const { user, userProfile: authUserProfile, loading: authLoading } = useAuth();
    const router = useRouter();
    const { toast } = useToast();

    const [formData, setFormData] = useState<Partial<UserProfile>>({});
    const [originalFormData, setOriginalFormData] = useState<Partial<UserProfile>>({});
    
    const [isSaving, setIsSaving] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    
    const [profileLoading, setProfileLoading] = useState(true);
    
    const isComplete = authUserProfile?.profileComplete === true;

    useEffect(() => {
        if (authLoading) {
            return;
        }
        if (!user) {
            router.push('/login');
            return;
        }

        const fetchProfile = async (uid: string) => {
            setProfileLoading(true);
            try {
                const profile = await getUserProfile(uid);
                if (profile) {
                    setFormData(profile);
                    setOriginalFormData(profile);
                } else if (authUserProfile) {
                    // Fallback to the context profile if direct fetch fails (e.g. offline)
                    setFormData(authUserProfile);
                    setOriginalFormData(authUserProfile);
                }
            } catch (error) {
                toast({
                    variant: "destructive",
                    title: "Failed to load profile",
                    description: "Could not load your profile data. Please check your connection."
                });
            } finally {
                setProfileLoading(false);
            }
        };

        if (user) {
            fetchProfile(user.uid);
        }
    }, [user, authUserProfile, authLoading, toast, router]);


    if (authLoading || profileLoading) {
        return <ProfileSkeleton />;
    }
    if (!user) {
        return null;
    }

    const handleSaveChanges = async () => {
        setIsSaving(true);
        try {
            if (formData.email && user.email && formData.email !== user.email) {
                if(user.providerData.some(p => p.providerId === 'password')) {
                    await updateEmail(user, formData.email).catch(authError => {
                        console.warn("Could not update email in auth, will proceed with profile save.", authError);
                         if (authError instanceof FirebaseError && authError.code === 'auth/requires-recent-login') {
                            throw authError; // Re-throw to be caught by outer catch block
                        }
                    });
                } else {
                     toast({ variant: 'destructive', title: 'Update Email via Provider', description: 'To change your email, please update it with your original sign-in provider (e.g., Google).' });
                }
            }

            const result = await saveUserProfile(user.uid, formData);
            
            if (result.success) {
                toast({ 
                    title: result.isOffline ? 'You are offline' : 'Profile Updated', 
                    description: result.isOffline ? 'Your profile changes will be saved when you reconnect.' : 'Your changes have been saved.' 
                });
                setOriginalFormData(formData);
                setIsEditing(false);
            } else {
                 throw result.error;
            }
        } catch (error: any) {
             let description = 'Could not update your profile. Please try again.';
            if (error instanceof FirebaseError && error.code === 'auth/requires-recent-login') {
                description = 'Updating your email requires a recent login. Please sign out and sign back in to continue.';
            } else if (error) {
                description = error.message || description;
            }
            toast({ variant: 'destructive', title: 'Save Failed', description });
        } finally {
            setIsSaving(false);
        }
    };
    

    const handleCancelEdit = () => {
        setFormData(originalFormData);
        setIsEditing(false);
    };

    const fallbackLetter = formData.displayName ? formData.displayName.charAt(0).toUpperCase() : (formData.email ? formData.email.charAt(0).toUpperCase() : 'U');


    return (
        <div className="space-y-8">
             <h1 className="text-3xl font-bold font-headline">My Profile</h1>

            <div className="grid gap-8 md:grid-cols-3 relative">
                 {!isComplete && <IncompleteProfileLock />}

                <div className={`md:col-span-1 space-y-8 ${!isComplete ? 'filter blur-sm pointer-events-none' : ''}`}>
                    <Card>
                        <CardHeader className="items-center text-center">
                            <Avatar className="h-24 w-24 mb-4">
                                <AvatarFallback className="text-3xl">{fallbackLetter}</AvatarFallback>
                            </Avatar>
                            <CardTitle className="font-headline">{formData.displayName || "New User"}</CardTitle>
                            <CardDescription className="text-muted-foreground">
                                {formData.email}
                            </CardDescription>
                             <Badge variant="secondary" className="mt-2 text-lg py-1 px-4">
                                <Trophy className="h-5 w-5 mr-2 text-yellow-400" />
                                {formData.matchPoints ?? 0} MatchPoints
                            </Badge>
                        </CardHeader>
                        <CardContent className="text-sm space-y-3">
                             <p><span className="font-semibold text-muted-foreground">Phone:</span> {formData.phoneNumber || 'Not Set'}</p>
                            <p><span className="font-semibold text-muted-foreground">Gender:</span> {formData.gender || 'Not Set'}</p>
                            <p><span className="font-semibold text-muted-foreground">Skill:</span> {formData.overallSkillLevel || 'Not Set'}</p>
                        </CardContent>
                    </Card>
                </div>
                <div className={`md:col-span-2 space-y-8 ${!isComplete ? 'filter blur-sm pointer-events-none' : ''}`}>
                    <Card>
                        <CardHeader>
                            <div className="flex justify-between items-start">
                                <div>
                                    <CardTitle className="font-headline">Your Information</CardTitle>
                                    <CardDescription>
                                        {isEditing ? 'Update your personal details.' : 'Your personal details.'}
                                    </CardDescription>
                                </div>
                                {!isEditing ? (
                                     <Button variant="ghost" size="icon" onClick={() => setIsEditing(true)}>
                                        <Pencil className="h-5 w-5" />
                                        <span className="sr-only">Edit Profile</span>
                                    </Button>
                                ) : (
                                    <Button variant="ghost" size="icon" onClick={handleCancelEdit}>
                                        <X className="h-5 w-5" />
                                        <span className="sr-only">Cancel Edit</span>
                                    </Button>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-6">
                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="displayName">Display Name</Label>
                                    <Input 
                                        id="displayName"
                                        value={formData.displayName || ''} 
                                        onChange={(e) => setFormData(p => ({...p, displayName: e.target.value}))}
                                        disabled={!isEditing || isSaving}
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="gender">Gender</Label>
                                     <Select 
                                        value={formData.gender || ''} 
                                        onValueChange={val => setFormData(p => ({...p, gender: val}))}
                                        disabled={!isEditing || isSaving}
                                    >
                                        <SelectTrigger id="gender"><SelectValue placeholder="Select gender"/></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Male">Male</SelectItem>
                                            <SelectItem value="Female">Female</SelectItem>
                                            <SelectItem value="Other">Other</SelectItem>
                                            <SelectItem value="Prefer not to say">Prefer not to say</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="email">Email Address</Label>
                                    <Input 
                                        id="email" 
                                        type="email"
                                        value={formData.email || ''} 
                                        onChange={(e) => setFormData(p => ({...p, email: e.target.value}))}
                                        disabled={!isEditing || isSaving}
                                    />
                                </div>
                                 <div>
                                    <Label htmlFor="phoneNumber">WhatsApp Number</Label>
                                    <Input 
                                        id="phoneNumber" 
                                        type="tel"
                                        value={formData.phoneNumber || ''} 
                                        onChange={(e) => setFormData(p => ({...p, phoneNumber: e.target.value}))}
                                        disabled={!isEditing || isSaving}
                                    />
                                </div>
                            </div>
                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="city">City of Residence</Label>
                                    <Select value={formData.city || ''} onValueChange={val => setFormData(p => ({...p, city: val}))} disabled={!isEditing || isSaving}>
                                        <SelectTrigger id="city"><SelectValue placeholder="Select your city" /></SelectTrigger>
                                        <SelectContent>{CITIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label htmlFor="overallSkillLevel">Overall Skill Level</Label>
                                    <Input 
                                        id="overallSkillLevel"
                                        value={formData.overallSkillLevel || ''} 
                                        onChange={(e) => setFormData(p => ({...p, overallSkillLevel: e.target.value}))}
                                        disabled={true}
                                    />
                                </div>
                            </div>
                            {isEditing && (
                                <div className="flex items-center gap-2 pt-2">
                                     <Button onClick={handleSaveChanges} disabled={isSaving}>
                                        {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                                        Save Changes
                                     </Button>
                                     <Button variant="outline" onClick={handleCancelEdit} disabled={isSaving}>Cancel</Button>
                                </div>
                             )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}

    
