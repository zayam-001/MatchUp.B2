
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
import { BarChart2, Save, Loader2, Pencil, MapPin, Check } from "lucide-react";
import { updateProfile } from 'firebase/auth';
import { updateEmail } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { CITIES } from '@/lib/location-data';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';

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
    const availableSports = ["Table Tennis", "Badminton", "Padel", "Pickleball", "Football", "Cricket", "Snooker"];

    const [displayName, setDisplayName] = useState('');
    const [email, setEmail] = useState('');
    const [skillLevel, setSkillLevel] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [cnic, setCnic] = useState('');
    const [dob, setDob] = useState<Date>();
    const [city, setCity] = useState('');
    const [selectedSports, setSelectedSports] = useState<string[]>([]);
    
    const [isSaving, setIsSaving] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [skillLevelLocked, setSkillLevelLocked] = useState(false);
    
    const [isOtpOpen, setIsOtpOpen] = useState(false);
    const [otp, setOtp] = useState('');
    const [isPhoneVerified, setIsPhoneVerified] = useState(false);
    const [locationCaptured, setLocationCaptured] = useState(false);

    // DOB dropdown data
    const years = Array.from({ length: 100 }, (_, i) => (new Date().getFullYear() - 18 - i).toString());
    const months = Array.from({ length: 12 }, (_, i) => ({ value: (i + 1).toString(), label: new Date(2000, i).toLocaleString('default', { month: 'long' }) }));
    const days = Array.from({ length: 31 }, (_, i) => (i + 1).toString());

    useEffect(() => {
        if (user) {
            // Load persisted auth data
            setDisplayName(user.displayName || '');
            setEmail(user.email || '');

            // Load persisted profile data from localStorage
            const savedProfile = localStorage.getItem(`userProfile_${user.uid}`);
            if (savedProfile) {
                const profileData = JSON.parse(savedProfile);
                setSkillLevel(profileData.skillLevel || '');
                setPhoneNumber(profileData.phoneNumber || '');
                setIsPhoneVerified(profileData.isPhoneVerified || false);
                setCnic(profileData.cnic || '');
                setDob(profileData.dob ? new Date(profileData.dob) : undefined);
                setCity(profileData.city || '');
                setSelectedSports(profileData.selectedSports || []);
                setLocationCaptured(profileData.locationCaptured || false);
                
                // Profile is complete, so lock skill level and go to view mode
                setSkillLevelLocked(true);
                setIsEditing(false);
            } else {
                // No saved profile, this is a new user, start in edit mode.
                setIsEditing(true);
                setSkillLevelLocked(false);
            }
        }
    }, [user]);


    if (authLoading) return <ProfileSkeleton />;
    if (!user) return <p>Please log in to view your profile.</p>;

    const handleSaveChanges = async () => {
        if (!user) {
            toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to save changes.' });
            return;
        }

        const validationChecks = [
            { check: displayName.trim().length >= 2, message: 'Display name must be at least 2 characters.' },
            { check: email.trim() !== '', message: 'Email address is required.' },
            { check: !!skillLevel, message: 'Please select your skill level.' },
            { check: !!dob, message: 'Please select your date of birth.' },
            { check: phoneNumber.trim() !== '', message: 'Mobile number is required.' },
            { check: isPhoneVerified, message: 'Please verify your mobile number.' },
            { check: cnic.trim() !== '', message: 'CNIC number is required.' },
            { check: !!city, message: 'Please select your city of residence.' },
            { check: locationCaptured, message: 'Please capture your precise location.' },
            { check: selectedSports.length > 0, message: 'Please select at least one sport you play.' },
        ];

        for (const { check, message } of validationChecks) {
            if (!check) {
                toast({
                    variant: 'destructive',
                    title: 'Incomplete Profile',
                    description: message,
                });
                return;
            }
        }

        setIsSaving(true);
        try {
            const promises = [];
            if (displayName !== user.displayName) {
                promises.push(updateProfile(user, { displayName }));
            }
            if (email !== user.email) {
                promises.push(updateEmail(user, email));
            }

            if (promises.length > 0) {
              await Promise.all(promises);
            }
            
            // In a real app, you'd save this to a database. For this prototype, we'll use localStorage.
            const userProfileData = {
              skillLevel,
              phoneNumber,
              isPhoneVerified,
              cnic,
              dob: dob?.toISOString(), // Store as ISO string to be JSON-safe
              city,
              selectedSports,
              locationCaptured
            };
            localStorage.setItem(`userProfile_${user.uid}`, JSON.stringify(userProfileData));
            
            await user.reload();
            toast({ title: 'Profile Updated', description: 'Your changes have been saved.' });
            setIsEditing(false);
            setSkillLevelLocked(true);
        } catch (error: any) {
            console.error("Profile update error:", error);
            let description = 'Could not update your profile. Please try again.';
            if (error.code === 'auth/requires-recent-login') {
                description = 'Updating sensitive info requires a recent login. Please sign out and sign back in.';
            }
             toast({ variant: 'destructive', title: 'Save Failed', description });
        } finally {
            setIsSaving(false);
        }
    };
    
    const handleVerifyOtp = () => {
        // This is a simulation. In a real app, you'd call your backend to verify the OTP.
        if (otp.length === 6) {
            setIsPhoneVerified(true);
            setIsOtpOpen(false);
            setOtp('');
            toast({ title: "Success", description: "Phone number verified." });
        } else {
            toast({ variant: "destructive", title: "Invalid OTP", description: "Please enter a 6-digit OTP." });
        }
    };

    const handleGetLocation = () => {
        if (!navigator.geolocation) {
            toast({ variant: "destructive", title: "Not Supported", description: "Geolocation is not supported by your browser." });
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                // In a real app, you would use these coordinates to perform a reverse geocode lookup
                // to get the address. For now, we'll just confirm capture.
                setLocationCaptured(true);
                toast({ title: "Location Captured", description: "Your current location has been recorded." });
            },
            () => {
                toast({ variant: "destructive", title: "Permission Denied", description: "Unable to retrieve your location. Please enable location permissions." });
            }
        );
    };

    const handleSportChange = (sport: string) => {
        setSelectedSports(prev => 
            prev.includes(sport) ? prev.filter(s => s !== sport) : [...prev, sport]
        );
    };
    
    const handleDatePartChange = (part: 'day' | 'month' | 'year', value: string) => {
        const newDob = dob ? new Date(dob.getTime()) : new Date(new Date().getFullYear() - 18, 0, 1);
        
        if (part === 'day') newDob.setDate(parseInt(value));
        if (part === 'month') newDob.setMonth(parseInt(value) - 1);
        if (part === 'year') newDob.setFullYear(parseInt(value));
    
        if (part === 'month' && newDob.getMonth() !== (parseInt(value) - 1)) {
            newDob.setDate(0); 
        }

        setDob(newDob);
    };

    const handleCancelEdit = () => {
        if (user) {
            // Reset to last saved state from auth and localStorage
            setDisplayName(user.displayName || '');
            setEmail(user.email || '');
            
            const savedProfile = localStorage.getItem(`userProfile_${user.uid}`);
            if (savedProfile) {
                const profileData = JSON.parse(savedProfile);
                setSkillLevel(profileData.skillLevel || '');
                setPhoneNumber(profileData.phoneNumber || '');
                setIsPhoneVerified(profileData.isPhoneVerified || false);
                setCnic(profileData.cnic || '');
                setDob(profileData.dob ? new Date(profileData.dob) : undefined);
                setCity(profileData.city || '');
                setSelectedSports(profileData.selectedSports || []);
                setLocationCaptured(profileData.locationCaptured || false);
            } else {
                // If there's no saved profile, just reset the non-auth fields.
                setSkillLevel('');
                setDob(undefined);
                setPhoneNumber('');
                setCnic('');
                setCity('');
                setSelectedSports([]);
                setIsPhoneVerified(false);
                setLocationCaptured(false);
            }
        }
        setIsEditing(false);
    };

    const fallbackLetter = displayName ? displayName.charAt(0).toUpperCase() : (email ? email.charAt(0).toUpperCase() : 'U');

    return (
        <div className="space-y-8">
             <h1 className="text-3xl font-bold font-headline">My Profile</h1>
            <div className="grid gap-8 md:grid-cols-3">
                <div className="md:col-span-1">
                    <Card>
                        <CardHeader className="items-center text-center">
                            <Avatar className="h-24 w-24 mb-4">
                                {user.photoURL && <AvatarImage src={user.photoURL} alt={displayName || 'User'} />}
                                <AvatarFallback className="text-3xl">{fallbackLetter}</AvatarFallback>
                            </Avatar>
                            <CardTitle className="font-headline">{displayName || "New User"}</CardTitle>
                             <CardDescription className="text-muted-foreground">
                                {email}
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
                                        {isEditing ? 'Update your personal details. All fields are mandatory.' : 'Your personal details.'}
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
                                    <Label htmlFor="displayName">Display Name</Label>
                                    <Input 
                                        id="displayName" 
                                        value={displayName} 
                                        onChange={(e) => setDisplayName(e.target.value)}
                                        disabled={!isEditing || isSaving}
                                    />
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
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                                 <div>
                                    <Label>Date of Birth</Label>
                                    <div className="grid grid-cols-3 gap-2">
                                        <Select
                                            value={dob ? dob.getDate().toString() : ""}
                                            onValueChange={(val) => handleDatePartChange('day', val)}
                                            disabled={!isEditing || isSaving}
                                        >
                                            <SelectTrigger id="dob-day" aria-label="Day"><SelectValue placeholder="Day" /></SelectTrigger>
                                            <SelectContent>
                                                {days.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                        <Select
                                            value={dob ? (dob.getMonth() + 1).toString() : ""}
                                            onValueChange={(val) => handleDatePartChange('month', val)}
                                            disabled={!isEditing || isSaving}
                                        >
                                            <SelectTrigger id="dob-month" aria-label="Month"><SelectValue placeholder="Month" /></SelectTrigger>
                                            <SelectContent>
                                                {months.map(m => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                        <Select
                                            value={dob ? dob.getFullYear().toString() : ""}
                                            onValueChange={(val) => handleDatePartChange('year', val)}
                                            disabled={!isEditing || isSaving}
                                        >
                                            <SelectTrigger id="dob-year" aria-label="Year"><SelectValue placeholder="Year" /></SelectTrigger>
                                            <SelectContent>
                                                {years.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>
                             
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="phoneNumber">Mobile Number</Label>
                                    <div className="flex gap-2">
                                        <Input 
                                            id="phoneNumber"
                                            value={phoneNumber} 
                                            onChange={(e) => setPhoneNumber(e.target.value)}
                                            disabled={!isEditing || isSaving || isPhoneVerified}
                                            placeholder="e.g. 3001234567"
                                        />
                                         <Button variant="outline" size="sm" onClick={() => setIsOtpOpen(true)} disabled={!isEditing || isSaving || !phoneNumber || isPhoneVerified}>
                                            {isPhoneVerified ? <Check className="h-4 w-4 text-green-500" /> : 'Verify'}
                                        </Button>
                                    </div>
                                </div>
                                <div>
                                    <Label htmlFor="cnic">CNIC Number</Label>
                                    <Input 
                                        id="cnic" 
                                        value={cnic} 
                                        onChange={(e) => setCnic(e.target.value)}
                                        disabled={!isEditing || isSaving}
                                        placeholder="e.g. 42101-1234567-8"
                                    />
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="city">City of Residence</Label>
                                    <div className="flex gap-2">
                                        <Select value={city} onValueChange={setCity} disabled={!isEditing || isSaving}>
                                            <SelectTrigger id="city">
                                                <SelectValue placeholder="Select your city" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {CITIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                        <Button variant="outline" size="icon" onClick={handleGetLocation} disabled={!isEditing || isSaving}>
                                            {locationCaptured ? <Check className="h-4 w-4 text-green-500" /> : <MapPin className="h-4 w-4" />}
                                            <span className="sr-only">Get current location</span>
                                        </Button>
                                    </div>
                                    {locationCaptured && isEditing && <p className="text-xs text-green-600 mt-2">Precise location captured.</p>}
                                </div>
                            </div>

                             <div>
                                <Label>Sports You Play</Label>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 rounded-lg border p-4 mt-2">
                                    {availableSports.map(sport => (
                                        <div key={sport} className="flex items-center space-x-2">
                                            <Checkbox 
                                                id={sport} 
                                                checked={selectedSports.includes(sport)}
                                                onCheckedChange={() => handleSportChange(sport)}
                                                disabled={!isEditing || isSaving}
                                            />
                                            <label
                                                htmlFor={sport}
                                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                            >
                                                {sport}
                                            </label>
                                        </div>
                                    ))}
                                </div>
                             </div>

                             {isEditing && (
                                <div className="flex items-center gap-2 pt-2">
                                     <Button onClick={handleSaveChanges} disabled={isSaving}>
                                        {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                                        {isSaving ? 'Saving...' : 'Save Changes'}
                                     </Button>
                                     <Button variant="outline" onClick={handleCancelEdit} disabled={isSaving}>
                                        Cancel
                                    </Button>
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
                        An OTP has been sent to your number. Please enter it below to verify. (This is a simulation - any 6 digits will work).
                    </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="otp" className="text-right">
                            OTP
                            </Label>
                            <Input
                            id="otp"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            className="col-span-3"
                            maxLength={6}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button onClick={handleVerifyOtp}>Verify OTP</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

        </div>
    );
}

    