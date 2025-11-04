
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
    };
    onUpdate: (data: Partial<{ displayName: string, gender: string, city: string }>) => void;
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
        </div>
    </div>
  );
}
