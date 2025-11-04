
'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CITIES } from '@/lib/location-data';

interface StepUserInfoProps {
    formData: {
        displayName: string;
        gender: string;
        city: string;
        homeClubName: string;
        homeClubLocation: string;
        phoneNumber?: string;
    };
    onUpdate: (data: Partial<{ displayName: string, gender: string, city: string, homeClubName: string, homeClubLocation: string, phoneNumber: string }>) => void;
}

export function StepUserInfo({ formData, onUpdate }: StepUserInfoProps) {
  return (
    <div className="space-y-6 animate-in fade-in-50 duration-300">
        <div>
            <h3 className="text-xl font-semibold font-headline">Tell us about yourself</h3>
            <p className="text-muted-foreground text-sm">This information helps us personalize your experience.</p>
        </div>
        <div className="space-y-4">
            <div>
                <Label htmlFor="displayName">Your Name</Label>
                <Input
                id="displayName"
                value={formData.displayName}
                onChange={(e) => onUpdate({ displayName: e.target.value })}
                placeholder="e.g., Alex Smith"
                />
            </div>
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <Label htmlFor="gender">Gender</Label>
                    <Select value={formData.gender} onValueChange={(value) => onUpdate({ gender: value })}>
                    <SelectTrigger id="gender">
                        <SelectValue placeholder="Select your gender" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                        <SelectItem value="Prefer not to say">Prefer not to say</SelectItem>
                    </SelectContent>
                    </Select>
                </div>
                <div>
                    <Label htmlFor="phoneNumber">WhatsApp Number</Label>
                    <Input
                        id="phoneNumber"
                        value={formData.phoneNumber || ''}
                        onChange={(e) => onUpdate({ phoneNumber: e.target.value })}
                        placeholder="+923001234567"
                    />
                </div>
            </div>
            <div>
                <Label htmlFor="city">Your City</Label>
                <Select value={formData.city} onValueChange={(value) => onUpdate({ city: value })}>
                    <SelectTrigger id="city">
                        <SelectValue placeholder="Select your city" />
                    </SelectTrigger>
                    <SelectContent>
                        {CITIES.map((city) => (
                            <SelectItem key={city} value={city}>
                                {city}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
             <div className="space-y-2">
                <Label htmlFor="homeClubName">Home Club Name</Label>
                <p className='text-xs text-muted-foreground'>This is the club near your house or the one you visit most.</p>
                <Input
                id="homeClubName"
                value={formData.homeClubName}
                onChange={(e) => onUpdate({ homeClubName: e.target.value })}
                placeholder="e.g., The Padel Court"
                />
            </div>
             <div className="space-y-2">
                <Label htmlFor="homeClubLocation">Home Club Location</Label>
                <Input
                id="homeClubLocation"
                value={formData.homeClubLocation}
                onChange={(e) => onUpdate({ homeClubLocation: e.target.value })}
                placeholder="e.g., DHA Phase 6, Karachi"
                />
            </div>
        </div>
    </div>
  );
}
