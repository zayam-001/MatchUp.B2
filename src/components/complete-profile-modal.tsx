
'use client';

import { useState, useEffect } from 'react';
import type { ComponentProps } from 'react';
import { useAuth } from '@/context/auth-provider';
import { getUserProfile, saveUserProfile, type UserProfile } from '@/services/user-service';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, X, AlertTriangle, Bike, Mountain, Waves, PersonStanding, Dumbbell, HeartPulse, Footprints, Volleyball, Disc, CircleDot, Target } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from './ui/scroll-area';
import { sportsList, skillLevels } from '@/lib/onboarding-data';

interface CompleteProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProfileUpdate: () => void;
}

export function CompleteProfileModal({ isOpen, onClose, onProfileUpdate }: CompleteProfileModalProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState<Partial<UserProfile>>({
    displayName: '',
    gender: '',
    // sportsPlayed: [],
    overallSkillLevel: 'Beginner',
  });

  useEffect(() => {
    if (isOpen && user) {
      getUserProfile(user.uid).then(profile => {
        if (profile) {
          setFormData({
            displayName: profile.displayName || user.displayName || '',
            gender: profile.gender || '',
            // sportsPlayed: profile.sportsPlayed || [],
            overallSkillLevel: profile.overallSkillLevel || 'Beginner'
          });
        } else {
            setFormData(prev => ({ ...prev, displayName: user.displayName || '' }));
        }
      });
    }
  }, [isOpen, user]);

  const handleSubmit = async () => {
    setError('');
    if (!formData.displayName || !formData.gender) {
        setError('Please fill out all fields and select at least one sport.');
        return;
    }
    
    setLoading(true);
    if (!user) {
        setError('User not found.');
        setLoading(false);
        return;
    }

    try {
        await saveUserProfile(user.uid, {
            ...formData,
            profileComplete: true,
        });
        toast({ title: 'Profile Updated!', description: 'Your profile is now complete.' });
        onProfileUpdate();
    } catch (e) {
        setError('Failed to save profile. Please try again.');
        console.error(e);
    } finally {
        setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-headline">Complete Your Profile</DialogTitle>
          <DialogDescription>
            Fill in the details below to get the most out of MatchUp.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[60vh] p-1 pr-4">
            <div className="space-y-4 p-2">
                {error && (
                    <div className="bg-destructive/10 text-destructive p-3 rounded-md text-sm flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4"/> {error}
                    </div>
                )}
                
                <div className="space-y-2">
                    <Label htmlFor="displayName">Display Name</Label>
                    <Input id="displayName" value={formData.displayName} onChange={e => setFormData({...formData, displayName: e.target.value})} />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="gender">Gender</Label>
                    <Select value={formData.gender} onValueChange={value => setFormData({...formData, gender: value || ''})}>
                        <SelectTrigger id="gender"><SelectValue placeholder="Select gender"/></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Male">Male</SelectItem>
                            <SelectItem value="Female">Female</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                            <SelectItem value="Prefer not to say">Prefer not to say</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="overallSkill">Overall Skill Level</Label>
                    <Select value={formData.overallSkillLevel} onValueChange={value => setFormData({...formData, overallSkillLevel: value})}>
                        <SelectTrigger id="overallSkill"><SelectValue /></SelectTrigger>
                        <SelectContent>
                           {skillLevels.map(level => <SelectItem key={level} value={level}>{level}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
            </div>
        </ScrollArea>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
            Save Profile
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
