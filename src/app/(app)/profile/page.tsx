
'use client';

import * as React from 'react';
import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/context/auth-provider';
import { Skeleton } from '@/components/ui/skeleton';
import { BarChart2, Save, Loader2, Pencil, MapPin, Check, UserCheck } from "lucide-react";
import { updateProfile, updateEmail } from 'firebase/auth';
import { FirebaseError } from 'firebase/app';
import { useToast } from '@/hooks/use-toast';
import { CITIES } from '@/lib/location-data';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { getUserProfile, saveUserProfile, type UserProfileData, isProfileComplete as checkIsProfileComplete } from '@/services/user-service';
import { CompleteProfileModal } from '@/components/complete-profile-modal';
import { useRouter } from 'next/navigation';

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
    const router = useRouter();
    const { toast } = useToast();

    const [profileData, setProfileData] = useState<Partial<UserProfileData>>({});
    const [isProfileComplete, setIsProfileComplete] = useState(false);
    
    const [email, setEmail] = useState('');
    const [dob, setDob] = useState<Date>();
    
    const [isSaving, setIsSaving] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    const [isOtpOpen, setIsOtpOpen] = useState(false);
    const [otp, setOtp] = useState('');
    const [profileLoading, setProfileLoading] = useState(true);

    const years = Array.from({ length: 100 }, (_, i) => (new Date().getFullYear() - 18 - i).toString());
    const months = Array.from({ length: 12 }, (_, i) => ({ value: (i + 1).toString(), label: new Date(2000, i).toLocaleString('default', { month: 'long' }) }));
    const days = Array.from({ length: 31 }, (_, i) => (i + 1).toString());

    const fetchProfile = useCallback(async (uid: string) => {
        setProfileLoading(true);
        try {
            const profile = await getUserProfile(uid);
            const complete = await checkIsProfileComplete(uid);
            setIsProfileComplete(complete);

            if (profile) {
                setProfileData(profile);
                setDob(profile.dob ? new Date(profile.dob) : undefined);
            } else {
                setIsEditing(true);
            }
             if (!complete) {
                // If the profile is not complete, we open the modal.
                // We also check if we are on the profile page, otherwise we might redirect from other pages.
                if (window.location.pathname === '/profile') {
                    router.push('/onboarding');
                }
            }
        } catch (error) {
            if (error instanceof FirebaseError && error.code === 'unavailable') {
                 toast({
                    variant: 'default',
                    title: 'Offline Mode',
                    description: 'Could not load your latest profile data. You are currently offline.',
                });
            } else {
                 toast({
                    variant: 'destructive',
                    title: 'Error Loading Profile',
                    description: 'Could not load your profile data. Please try refreshing the page.'
                });
            }
            setIsEditing(true);
        } finally {
            setProfileLoading(false);
        }
    }, [toast, router]);

    useEffect(() => {
        if (user) {
            setEmail(user.email || '');
            fetchProfile(user.uid);
        }
         if (!authLoading && !user) {
            router.push('/login');
        }
    }, [user, authLoading, fetchProfile, router]);


    if (authLoading || profileLoading) {
        return <ProfileSkeleton />;
    }
    if (!user) {
        return null; // or a login prompt
    }

    const handleSaveChanges = async () => {
        setIsSaving(true);
        try {
            if (email !== user.email) {
                await updateEmail(user, email);
            }

            const dataToSave: Partial<UserProfileData> = {
                ...profileData,
                dob: dob ? dob.toISOString() : undefined,
            };

            await saveUserProfile(user, dataToSave);
            await user.reload();
            
            toast({ title: 'Profile Updated', description: 'Your changes have been saved.' });
            setIsEditing(false);
        } catch (error: any) {
            let description = 'Could not update your profile. Please try again.';
            if (error instanceof FirebaseError && error.code === 'auth/requires-recent-login') {
                description = 'Updating sensitive info requires a recent login. Please sign out and sign back in.';
            }
             toast({ variant: 'destructive', title: 'Save Failed', description });
        } finally {
            setIsSaving(false);
        }
    };
    
    const handleVerifyOtp = () => {
        if (otp.length === 6) {
            setProfileData(prev => ({...prev, isPhoneVerified: true}));
            setIsOtpOpen(false);
            setOtp('');
            toast({ title: "Success", description: "Phone number verified." });
        } else {
            toast({ variant: "destructive", title: "Invalid OTP", description: "Please enter a 6-digit OTP." });
        }
    };

    const handleGetLocation = () => {
        navigator.geolocation.getCurrentPosition(
            () => {
                setProfileData(prev => ({...prev, locationCaptured: true, address: 'Location Captured', city: 'Karachi' }));
                toast({ title: "Location Captured", description: "Your current location has been recorded." });
            },
            () => {
                toast({ variant: "destructive", title: "Permission Denied", description: "Unable to retrieve your location." });
            }
        );
    };

    const handleDatePartChange = (part: 'day' | 'month' | 'year', value: string) => {
        const newDob = dob ? new Date(dob.getTime()) : new Date(new Date().getFullYear() - 18, 0, 1);
        if (part === 'day') newDob.setDate(parseInt(value));
        if (part === 'month') newDob.setMonth(parseInt(value) - 1);
        if (part === 'year') newDob.setFullYear(parseInt(value));
        if (part === 'month' && newDob.getMonth() !== (parseInt(value) - 1)) { newDob.setDate(0); }
        setDob(newDob);
    };

    const handleCancelEdit = () => {
        fetchProfile(user.uid);
        setIsEditing(false);
    };

    const handleProfileUpdate = () => {
        fetchProfile(user.uid);
        setIsModalOpen(false);
    };

    const fallbackLetter = profileData.displayName ? profileData.displayName.charAt(0).toUpperCase() : (email ? email.charAt(0).toUpperCase() : 'U');

    return (
        <div className="space-y-8">
             <h1 className="text-3xl font-bold font-headline">My Profile</h1>

             {!isProfileComplete && (
                <Card className="bg-primary-foreground border-primary/50">
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                        <div className="bg-primary/10 p-3 rounded-full">
                            <UserCheck className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                            <CardTitle className="font-headline text-lg">Your Profile is Incomplete</CardTitle>
                            <CardDescription>
                                Click the button to provide all necessary details to continue.
                            </CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <Button onClick={() => setIsModalOpen(true)}>Complete Profile</Button>
                    </CardContent>
                </Card>
            )}

            <div className="grid gap-8 md:grid-cols-3">
                <div className="md:col-span-1">
                    <Card>
                        <CardHeader className="items-center text-center">
                            <Avatar className="h-24 w-24 mb-4">
                                <AvatarFallback className="text-3xl">{fallbackLetter}</AvatarFallback>
                            </Avatar>
                            <CardTitle className="font-headline">{profileData.displayName || "New User"}</CardTitle>
                             <CardDescription className="text-muted-foreground">
                                {email}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="text-sm space-y-3">
                             <div className="flex items-center gap-2 text-muted-foreground">
                                <BarChart2 className="h-4 w-4" />
                                <span>Skill: {profileData.skillLevel || 'Not Set'}</span>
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
                                        {isEditing ? 'Update your personal details.' : 'Your personal details.'}
                                    </CardDescription>
                                </div>
                                {!isEditing && (
                                     <Button variant="ghost" size="icon" onClick={() => setIsEditing(true)}>
                                        <Pencil className="h-5 w-5" />
                                        <span className="sr-only">Edit Profile</span>
                                    </Button>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-6">
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Label>Display Name</Label>
                                    <Input value={profileData.displayName || ''} disabled />
                                    <p className="text-xs text-muted-foreground mt-1">Complete profile to change.</p>
                                </div>
                                <div>
                                    <Label>Gender</Label>
                                    <Input value={profileData.gender || ''} disabled />
                                    <p className="text-xs text-muted-foreground mt-1">Complete profile to change.</p>
                                </div>
                            </div>
                            <div>
                                <Label htmlFor="email">Email Address</Label>
                                <Input 
                                    id="email" 
                                    type="email"
                                    value={email} 
                                    onChange={(e) => setEmail(e.target.value)}
                                    disabled={!isEditing || isSaving}
                                />
                            </div>
                            <div>
                                <Label>Date of Birth</Label>
                                <div className="grid grid-cols-3 gap-2">
                                    <Select
                                        value={dob ? dob.getDate().toString() : ""}
                                        onValueChange={(val) => handleDatePartChange('day', val)}
                                        disabled={!isEditing || isSaving}
                                    >
                                        <SelectTrigger id="dob-day" aria-label="Day"><SelectValue placeholder="Day" /></SelectTrigger>
                                        <SelectContent>{days.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                                    </Select>
                                    <Select
                                        value={dob ? (dob.getMonth() + 1).toString() : ""}
                                        onValueChange={(val) => handleDatePartChange('month', val)}
                                        disabled={!isEditing || isSaving}
                                    >
                                        <SelectTrigger id="dob-month" aria-label="Month"><SelectValue placeholder="Month" /></SelectTrigger>
                                        <SelectContent>{months.map(m => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}</SelectContent>
                                    </Select>
                                    <Select
                                        value={dob ? dob.getFullYear().toString() : ""}
                                        onValueChange={(val) => handleDatePartChange('year', val)}
                                        disabled={!isEditing || isSaving}
                                    >
                                        <SelectTrigger id="dob-year" aria-label="Year"><SelectValue placeholder="Year" /></SelectTrigger>
                                        <SelectContent>{years.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}</SelectContent>
                                    </Select>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="phoneNumber">Mobile Number</Label>
                                    <div className="flex gap-2">
                                        <Input 
                                            id="phoneNumber"
                                            value={profileData.phoneNumber || ''} 
                                            onChange={(e) => setProfileData(p => ({...p, phoneNumber: e.target.value}))}
                                            disabled={!isEditing || isSaving || profileData.isPhoneVerified}
                                            placeholder="e.g. 3001234567"
                                        />
                                         <Button variant="outline" size="sm" onClick={() => setIsOtpOpen(true)} disabled={!isEditing || isSaving || !profileData.phoneNumber || profileData.isPhoneVerified}>
                                            {profileData.isPhoneVerified ? <Check className="h-4 w-4 text-green-500" /> : 'Verify'}
                                        </Button>
                                    </div>
                                </div>
                                <div>
                                    <Label htmlFor="cnic">CNIC Number</Label>
                                    <Input 
                                        id="cnic" 
                                        value={profileData.cnic || ''} 
                                        onChange={(e) => setProfileData(p => ({...p, cnic: e.target.value}))}
                                        disabled={!isEditing || isSaving}
                                        placeholder="e.g. 42101-1234567-8"
                                    />
                                </div>
                            </div>
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="city">City of Residence</Label>
                                    <Select value={profileData.city || ''} onValueChange={val => setProfileData(p => ({...p, city: val}))} disabled={!isEditing || isSaving}>
                                        <SelectTrigger id="city"><SelectValue placeholder="Select your city" /></SelectTrigger>
                                        <SelectContent>{CITIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                                    </Select>
                                </div>
                                 <div>
                                    <Label htmlFor="address">Address</Label>
                                    <div className="flex gap-2">
                                        <Input
                                            id="address"
                                            value={profileData.address || ''}
                                            onChange={(e) => setProfileData(p => ({...p, address: e.target.value}))}
                                            disabled={!isEditing || isSaving || profileData.locationCaptured}
                                            placeholder="Click the pin to capture"
                                            readOnly={profileData.locationCaptured}
                                        />
                                        <Button variant="outline" size="icon" onClick={handleGetLocation} disabled={!isEditing || isSaving || profileData.locationCaptured}>
                                            {profileData.locationCaptured ? <Check className="h-4 w-4 text-green-500" /> : <MapPin className="h-4 w-4" />}
                                        </Button>
                                    </div>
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
            <Dialog open={isOtpOpen} onOpenChange={setIsOtpOpen}>
                <DialogContent>
                    <DialogHeader>
                    <DialogTitle>Verify your Phone Number</DialogTitle>
                    <DialogDescription>
                        An OTP has been sent. (This is a simulation - any 6 digits will work).
                    </DialogDescription>
                    </DialogHeader>
                    <Input id="otp" value={otp} onChange={(e) => setOtp(e.target.value)} maxLength={6} />
                    <DialogFooter>
                        <Button onClick={handleVerifyOtp}>Verify OTP</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            <CompleteProfileModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onProfileUpdate={handleProfileUpdate}
            />
        </div>
    );
}
