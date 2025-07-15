
'use client';

import { useState, useEffect } from 'react';
import type { ComponentProps } from 'react';
import { useAuth } from '@/context/auth-provider';
import { getUserProfile, saveUserProfile, type UserProfileData } from '@/services/user-service';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, X, AlertTriangle, Bike, Mountain, Waves, PersonStanding, Dumbbell, HeartPulse, Footprints, Volleyball, Disc, CircleDot, Target } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from './ui/scroll-area';
import { BadmintonIcon } from '@/components/icons/badminton-icon';
import { BasketballIcon } from '@/components/icons/basketball-icon';
import { GolfIcon } from '@/components/icons/golf-icon';
import { PadelIcon } from '@/components/icons/padel-icon';
import { ParasportsIcon } from '@/components/icons/parasports-icon';
import { TableTennisIcon } from '@/components/icons/table-tennis-icon';
import { TennisIcon } from '@/components/icons/tennis-icon';


const HandPlatter = (props: React.ComponentProps<'svg'>) => ( // Placeholder for Yoga
  <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3a7 7 0 0 1 7 7c0 5-7 11-7 11s-7-6-7-11a7 7 0 0 1 7-7z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const SPORTS_LIST = [
    { name: 'BMX', icon: Bike },
    { name: 'Climbing', icon: Mountain },
    { name: 'Swimming', icon: Waves },
    { name: 'Table Tennis', icon: TableTennisIcon },
    { name: 'Parasports', icon: ParasportsIcon },
    { name: 'Badminton', icon: BadmintonIcon },
    { name: 'Gym', icon: Dumbbell },
    { name: 'Pilates', icon: HeartPulse },
    { name: 'Yoga', icon: HandPlatter },
    { name: 'Beach Tennis', icon: TennisIcon },
    { name: 'Running', icon: Footprints },
    { name: 'Cycling', icon: Bike },
    { name: 'Squash', icon: Disc },
    { name: 'Football', icon: Disc },
    { name: 'Volleyball', icon: Volleyball },
    { name: 'Golf', icon: GolfIcon },
    { name: 'Padel', icon: PadelIcon },
    { name: 'Tennis', icon: TennisIcon },
    { name: 'Basketball', icon: BasketballIcon }
];
const SKILL_LEVELS = ['Beginner', 'Skilled Beginner', 'Lower Intermediate', 'Intermediate', 'Upper Intermediate', 'Advance', 'Expert'];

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
  const [formData, setFormData] = useState<Partial<UserProfileData>>({
    displayName: '',
    gender: '',
    sportsPlayed: [],
    skillLevel: 'Beginner',
  });

  useEffect(() => {
    if (isOpen && user) {
      getUserProfile(user.uid).then(profile => {
        if (profile) {
          setFormData({
            displayName: profile.displayName || user.displayName || '',
            gender: profile.gender || '',
            sportsPlayed: profile.selectedSports || [],
            skillLevel: profile.skillLevel || 'Beginner'
          });
        } else {
            setFormData(prev => ({ ...prev, displayName: user.displayName || '' }));
        }
      });
    }
  }, [isOpen, user]);

  const handleSportSelection = (sportName: string) => {
    setFormData(prev => {
        const currentSports = prev.sportsPlayed || [];
        const isSelected = currentSports.some(s => s.name === sportName);
        
        let newSportsPlayed;
        if (isSelected) {
            newSportsPlayed = currentSports.filter(s => s.name !== sportName);
        } else {
            newSportsPlayed = [...currentSports, { name: sportName, level: 'Beginner', durationYears: 0, frequencyMonthly: 0 }];
        }
        return { ...prev, sportsPlayed: newSportsPlayed };
    });
  };
  
  const handleSportDetailChange = (sportName: string, field: string, value: any) => {
    setFormData(prev => {
        const newSportsPlayed = (prev.sportsPlayed || []).map(sport => 
            sport.name === sportName ? { ...sport, [field]: value } : sport
        );
        return { ...prev, sportsPlayed: newSportsPlayed };
    });
  };


  const handleSubmit = async () => {
    setError('');
    if (!formData.displayName || !formData.gender || !formData.sportsPlayed || formData.sportsPlayed.length === 0) {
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
        await saveUserProfile(user, {
            ...formData,
            profileComplete: true,
            // Fields from main profile page - we don't overwrite them here
            // we will merge them in saveUserProfile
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
                    <Select value={formData.gender} onValueChange={value => setFormData({...formData, gender: value})}>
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
                    <Label>Sports You Play</Label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2 border p-2 rounded-md">
                        {SPORTS_LIST.map(sport => (
                            <div key={sport.name} className="flex items-center space-x-2">
                                <Checkbox id={`modal-${sport.name}`} checked={(formData.sportsPlayed || []).some(s => s.name === sport.name)} onCheckedChange={() => handleSportSelection(sport.name)} />
                                <Label htmlFor={`modal-${sport.name}`} className="text-sm font-normal flex items-center gap-2 cursor-pointer">
                                  <sport.icon className="h-4 w-4 text-muted-foreground" />
                                  {sport.name}
                                </Label>
                            </div>
                        ))}
                    </div>
                </div>

                {(formData.sportsPlayed || []).length > 0 && (
                    <div className="space-y-4 pt-2">
                        <Label>Your Skill in Each Sport</Label>
                        {(formData.sportsPlayed || []).map(sport => (
                            <div key={sport.name} className="border p-3 rounded-md space-y-2 bg-secondary/50">
                                <h4 className="font-semibold">{sport.name}</h4>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                                     <div>
                                        <Label className="text-xs text-muted-foreground">Skill Level</Label>
                                        <Select value={sport.level} onValueChange={value => handleSportDetailChange(sport.name, 'level', value)}>
                                            <SelectTrigger><SelectValue/></SelectTrigger>
                                            <SelectContent>
                                                {SKILL_LEVELS.map(level => <SelectItem key={level} value={level}>{level}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                     </div>
                                     <div>
                                        <Label className="text-xs text-muted-foreground">Years Played</Label>
                                        <Input type="number" value={sport.durationYears} onChange={e => handleSportDetailChange(sport.name, 'durationYears', parseInt(e.target.value))} />
                                     </div>
                                      <div>
                                        <Label className="text-xs text-muted-foreground">Times/Month</Label>
                                        <Input type="number" value={sport.frequencyMonthly} onChange={e => handleSportDetailChange(sport.name, 'frequencyMonthly', parseInt(e.target.value))} />
                                     </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
                 <div className="space-y-2">
                    <Label htmlFor="overallSkill">Overall Skill Level</Label>
                    <Select value={formData.skillLevel} onValueChange={value => setFormData({...formData, skillLevel: value})}>
                        <SelectTrigger id="overallSkill"><SelectValue /></SelectTrigger>
                        <SelectContent>
                           {SKILL_LEVELS.map(level => <SelectItem key={level} value={level}>{level}</SelectItem>)}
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
