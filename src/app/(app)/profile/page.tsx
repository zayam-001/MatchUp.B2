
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
import { Save, Loader2, Pencil, MapPin, Check, UserCheck, X, Star } from "lucide-react";
import { updateEmail } from 'firebase/auth';
import { FirebaseError } from 'firebase/app';
import { useToast } from '@/hooks/use-toast';
import { CITIES } from '@/lib/location-data';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { getUserProfile, saveUserProfile, type UserProfileData } from '@/services/user-service';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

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
    const { user, userProfile, loading: authLoading } = useAuth();
    const router = useRouter();
    const { toast } = useToast();

    const [formData, setFormData] = useState<Partial<UserProfileData>>({});
    const [originalFormData, setOriginalFormData] = useState<Partial<UserProfileData>>({});
    const [email, setEmail] = useState('');
    const [originalEmail, setOriginalEmail] = useState('');
    
    const [isSaving, setIsSaving] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    
    const [isOtpOpen, setIsOtpOpen] = useState(false);
    const [otp, setOtp] = useState('');
    const [profileLoading, setProfileLoading] = useState(true);
    
    const isComplete = userProfile?.profileComplete === true;

    const fetchProfile = useCallback(async (uid: string) => {
        setProfileLoading(true);
        const profile = await getUserProfile(uid);
        if (profile) {
            setFormData(profile);
            setOriginalFormData(profile);
        }
        setProfileLoading(false);
    }, []);

    useEffect(() => {
        if (authLoading) {
            setProfileLoading(true);
            return;
        }
        if (!user) {
            router.push('/login');
            return;
        }

        setEmail(user.email || '');
        setOriginalEmail(user.email || '');
        
        if (userProfile) {
            setFormData(userProfile);
            setOriginalFormData(userProfile);
            setProfileLoading(false);
        } else {
            fetchProfile(user.uid);
        }
    }, [user, userProfile, authLoading, fetchProfile, router]);


    if (authLoading || profileLoading) {
        return <ProfileSkeleton />;
    }
    if (!user) {
        return null;
    }

    const handleSaveChanges = async () => {
        setIsSaving(true);
        try {
            if (email !== user.email && user.email) {
                await updateEmail(user, email).catch(authError => {
                    console.warn("Could not update email in auth, will proceed with profile save.", authError);
                });
            }

            const result = await saveUserProfile(user, formData);
            
            if (result.success) {
                toast({ 
                    title: result.isOffline ? 'You are offline' : 'Profile Updated', 
                    description: result.isOffline ? 'Your profile changes will be saved when you reconnect.' : 'Your changes have been saved.' 
                });
                setOriginalFormData(formData);
                setOriginalEmail(email);
                setIsEditing(false);
            } else {
                let description = 'Could not update your profile. Please try again.';
                if (result.error instanceof FirebaseError && result.error.code === 'auth/requires-recent-login') {
                    description = 'Updating sensitive info requires a recent login. Please sign out and sign back in.';
                }
                toast({ variant: 'destructive', title: 'Save Failed', description });
            }
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Save Failed', description: 'An unexpected error occurred.' });
        } finally {
            setIsSaving(false);
        }
    };
    
    const years = Array.from({ length: 100 }, (_, i) => (new Date().getFullYear() - 18 - i).toString());
    const months = Array.from({ length: 12 }, (_, i) => ({ value: (i + 1).toString(), label: new Date(2000, i).toLocaleString('default', { month: 'long' }) }));
    
    const dob = formData.dob ? new Date(formData.dob) : undefined;
    const daysInMonth = dob ? new Date(dob.getFullYear(), dob.getMonth() + 1, 0).getDate() : 31;
    const days = Array.from({ length: daysInMonth }, (_, i) => (i + 1).toString());

    const handleVerifyOtp = () => {
        if (otp.length === 6) {
            setFormData(prev => ({...prev, isPhoneVerified: true}));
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
                setFormData(prev => ({...prev, locationCaptured: true, address: 'Location Captured', city: 'Karachi' }));
                toast({ title: "Location Captured", description: "Your current location has been recorded." });
            },
            () => {
                toast({ variant: "destructive", title: "Permission Denied", description: "Unable to retrieve your location." });
            }
        );
    };

    const handleDatePartChange = (part: 'day' | 'month' | 'year', value: string) => {
        const newDob = formData.dob ? new Date(formData.dob) : new Date(new Date().getFullYear() - 18, 0, 1);
        if (part === 'day') newDob.setDate(parseInt(value));
        if (part === 'month') newDob.setMonth(parseInt(value) - 1);
        if (part === 'year') newDob.setFullYear(parseInt(value));
        if (part === 'month' && newDob.getMonth() !== (parseInt(value) - 1)) { newDob.setDate(0); }
        setFormData(p => ({...p, dob: newDob.toISOString()}));
    };

    const handleCancelEdit = () => {
        setFormData(originalFormData);
        setEmail(originalEmail);
        setIsEditing(false);
    };

    const fallbackLetter = formData.displayName ? formData.displayName.charAt(0).toUpperCase() : (email ? email.charAt(0).toUpperCase() : 'U');

    // Calculate rating and tags from actual user profile data
    const overallRating = userProfile?.reviews && userProfile.reviews.length > 0 
        ? userProfile.reviews.reduce((acc, r) => acc + r.rating, 0) / userProfile.reviews.length
        : 0;

    const sportsWithTags = userProfile?.sportsPlayed?.map(sport => {
        const relevantReviews = userProfile.reviews?.filter(r => r.sport === sport.name) || [];
        const tagCounts = relevantReviews.flatMap(r => r.tags).reduce((acc, tag) => {
            acc[tag] = (acc[tag] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        const topTags = Object.entries(tagCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(entry => entry[0]);

        return {
            name: sport.name,
            tags: topTags
        };
    }) || [];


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
                                {email}
                            </CardDescription>
                             <div className="flex items-center gap-1 pt-2">
                                {[...Array(5)].map((_, i) => (
                                    <Star key={i} className={`h-5 w-5 ${i < Math.round(overallRating) ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground/30'}`} />
                                ))}
                                {overallRating > 0 && <span className="text-sm font-bold ml-1">({overallRating.toFixed(1)})</span>}
                            </div>
                        </CardHeader>
                        <CardContent className="text-sm space-y-3">
                            <p><span className="font-semibold text-muted-foreground">Gender:</span> {formData.gender || 'Not Set'}</p>
                            <p><span className="font-semibold text-muted-foreground">Skill:</span> {formData.skillLevel || 'Not Set'}</p>
                        </CardContent>
                    </Card>
                    
                    <Card>
                        <CardHeader>
                            <CardTitle className="font-headline text-lg">Skill Tags</CardTitle>
                            <CardDescription>Top tags from community reviews.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                           {sportsWithTags.length > 0 ? sportsWithTags.map(sport => (
                               <div key={sport.name}>
                                   <h4 className="font-semibold">{sport.name}</h4>
                                   {sport.tags.length > 0 ? (
                                        <div className="flex flex-wrap gap-1 mt-1">
                                            {sport.tags.map(tag => <Badge key={tag} variant="secondary">{tag}</Badge>)}
                                        </div>
                                   ) : (
                                        <p className="text-xs text-muted-foreground">No tags for this sport yet.</p>
                                   )}
                               </div>
                           )) : (
                               <p className="text-sm text-muted-foreground">No reviews yet.</p>
                           )}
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
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="phoneNumber">Mobile Number</Label>
                                    <div className="flex gap-2">
                                        <Input 
                                            id="phoneNumber"
                                            value={formData.phoneNumber || ''} 
                                            onChange={(e) => setFormData(p => ({...p, phoneNumber: e.target.value}))}
                                            disabled={!isEditing || isSaving || formData.isPhoneVerified}
                                            placeholder="e.g. 3001234567"
                                        />
                                         <Button variant="outline" size="sm" onClick={() => setIsOtpOpen(true)} disabled={!isEditing || isSaving || !formData.phoneNumber || formData.isPhoneVerified}>
                                            {formData.isPhoneVerified ? <Check className="h-4 w-4 text-green-500" /> : 'Verify'}
                                        </Button>
                                    </div>
                                </div>
                                <div>
                                    <Label htmlFor="cnic">CNIC Number</Label>
                                    <Input 
                                        id="cnic" 
                                        value={formData.cnic || ''} 
                                        onChange={(e) => setFormData(p => ({...p, cnic: e.target.value}))}
                                        disabled={!isEditing || isSaving}
                                        placeholder="e.g. 42101-1234567-8"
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
                                    <Label htmlFor="address">Address</Label>
                                    <div className="flex gap-2">
                                        <Input
                                            id="address"
                                            value={formData.address || ''}
                                            onChange={(e) => setFormData(p => ({...p, address: e.target.value}))}
                                            disabled={!isEditing || isSaving || !!formData.locationCaptured}
                                            placeholder="Click the pin to capture"
                                            readOnly={!!formData.locationCaptured}
                                        />
                                        <Button variant="outline" size="icon" onClick={handleGetLocation} disabled={!isEditing || isSaving || !!formData.locationCaptured}>
                                            {!!formData.locationCaptured ? <Check className="h-4 w-4 text-green-500" /> : <MapPin className="h-4 w-4" />}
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
        </div>
    );
}
