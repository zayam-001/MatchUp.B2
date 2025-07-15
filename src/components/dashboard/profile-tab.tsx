
'use client';
import { useState, useEffect } from "react";
import { useAuth } from "@/context/auth-provider";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Pencil, Trash2 } from "lucide-react";
import { sportsList, skillLevels } from "@/lib/onboarding-data";


export const ProfileTab = ({ showMessage, setShowCompleteProfileModal }: { showMessage: (msg: string, type?: string) => void, setShowCompleteProfileModal: (show: boolean) => void }) => {
  const { user, userProfile } = useAuth();
  const [profile, setProfile] = useState<any>(userProfile);
  const [editMode, setEditMode] = useState(false);
  
  // Form state
  const [displayName, setDisplayName] = useState('');
  const [skillLevel, setSkillLevel] = useState('');
  const [gender, setGender] = useState('');
  const [username, setUsername] = useState('');
  const [sportsPlayed, setSportsPlayed] = useState<any[]>([]);

  useEffect(() => {
    if (userProfile) {
      setProfile(userProfile);
      setDisplayName(userProfile.displayName || '');
      setSkillLevel(userProfile.skillLevel || 'Beginner');
      setGender(userProfile.gender || '');
      setUsername(userProfile.username || '');
      setSportsPlayed(userProfile.sportsPlayed || []);
    }
  }, [userProfile]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !user?.uid || !profile) return;

    try {
      const userDocRef = doc(db, `users/${user.uid}`);
      await updateDoc(userDocRef, {
        displayName: displayName.trim(),
        skillLevel: skillLevel,
        gender: gender,
        username: username.trim(),
        sportsPlayed: sportsPlayed,
        profileComplete: true 
      });
      showMessage('Profile updated successfully!', 'success');
      setEditMode(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      showMessage('Failed to update profile.', 'error');
    }
  };

  const handleAddSport = () => {
    setSportsPlayed([...sportsPlayed, { name: '', level: 'Beginner', durationYears: 0, frequencyMonthly: 0 }]);
  };

  const handleRemoveSport = (index: number) => {
    setSportsPlayed(sportsPlayed.filter((_, i) => i !== index));
  };

  const handleSportChange = (index: number, field: string, value: any) => {
    const newSports = [...sportsPlayed];
    newSports[index] = { ...newSports[index], [field]: value };
    setSportsPlayed(newSports);
  };

  if (!profile) return (
      <Card>
          <CardHeader><CardTitle>Profile</CardTitle></CardHeader>
          <CardContent><Skeleton className="h-40 w-full"/></CardContent>
      </Card>
  )

  return (
    <Card>
        <CardHeader>
            <div className="flex justify-between items-start">
                <div>
                    <CardTitle className="font-headline">My Profile</CardTitle>
                    <CardDescription>View and edit your profile information.</CardDescription>
                </div>
                 {!editMode && (
                    <Button variant="ghost" size="icon" onClick={() => setEditMode(true)}>
                        <Pencil />
                    </Button>
                )}
            </div>
        </CardHeader>
        <CardContent>
            {editMode ? (
                <form onSubmit={handleUpdateProfile} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <Label>Display Name</Label>
                            <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} required />
                        </div>
                         <div>
                            <Label>Username</Label>
                            <Input value={username} onChange={(e) => setUsername(e.target.value)} required />
                        </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <Label>Gender</Label>
                             <Select value={gender} onValueChange={setGender} required>
                                <SelectTrigger><SelectValue/></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Male">Male</SelectItem>
                                    <SelectItem value="Female">Female</SelectItem>
                                    <SelectItem value="Other">Other</SelectItem>
                                    <SelectItem value="Prefer not to say">Prefer not to say</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label>Overall Skill Level</Label>
                            <Select value={skillLevel} onValueChange={setSkillLevel}>
                                <SelectTrigger><SelectValue/></SelectTrigger>
                                <SelectContent>
                                    {skillLevels.map(level => <SelectItem key={level} value={level}>{level}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold mb-2">Sports Played</h3>
                        <div className="space-y-4">
                        {sportsPlayed.map((sport, index) => (
                            <div key={index} className="border p-4 rounded-md space-y-2 bg-secondary/30 relative">
                                <Button size="icon" variant="ghost" className="absolute top-2 right-2 h-6 w-6" onClick={() => handleRemoveSport(index)}><Trash2 className="h-4 w-4 text-destructive"/></Button>
                                <div className="grid md:grid-cols-2 gap-4">
                                     <div>
                                        <Label>Sport</Label>
                                        <Select value={sport.name} onValueChange={(val) => handleSportChange(index, 'name', val)}>
                                            <SelectTrigger><SelectValue/></SelectTrigger>
                                            <SelectContent>
                                                {sportsList.map(s => <SelectItem key={s.name} value={s.name}>{s.name}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div>
                                        <Label>Skill Level</Label>
                                        <Select value={sport.level} onValueChange={(val) => handleSportChange(index, 'level', val)}>
                                            <SelectTrigger><SelectValue/></SelectTrigger>
                                            <SelectContent>
                                                {skillLevels.map(level => <SelectItem key={level} value={level}>{level}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                                 <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                        <Label>Years Played</Label>
                                        <Input type="number" value={sport.durationYears} onChange={(e) => handleSportChange(index, 'durationYears', e.target.value)} />
                                    </div>
                                    <div>
                                        <Label>Times per Month</Label>
                                        <Input type="number" value={sport.frequencyMonthly} onChange={(e) => handleSportChange(index, 'frequencyMonthly', e.target.value)} />
                                    </div>
                                </div>
                            </div>
                        ))}
                        </div>
                        <Button variant="outline" size="sm" onClick={handleAddSport} className="mt-4">Add Sport</Button>
                    </div>
                    
                    <div className="flex gap-2">
                        <Button type="submit">Save Changes</Button>
                        <Button variant="ghost" onClick={() => setEditMode(false)}>Cancel</Button>
                    </div>
                </form>
            ) : (
                <div className="space-y-4">
                    <p><span className="font-semibold text-muted-foreground">Display Name:</span> {profile.displayName}</p>
                    <p><span className="font-semibold text-muted-foreground">Username:</span> {profile.username || 'N/A'}</p>
                    <p><span className="font-semibold text-muted-foreground">Gender:</span> {profile.gender || 'N/A'}</p>
                    <p><span className="font-semibold text-muted-foreground">Email:</span> {profile.email}</p>
                    <p><span className="font-semibold text-muted-foreground">Overall Skill:</span> {profile.skillLevel}</p>
                     
                    <div>
                        <h4 className="font-semibold text-muted-foreground">Sports</h4>
                         <ul className="list-disc list-inside">
                            {(profile.sportsPlayed || []).map((sport: any, index: number) => (
                                <li key={index}>
                                    {sport.name}: {sport.level}
                                </li>
                            ))}
                        </ul>
                    </div>
                     {!profile.profileComplete && (
                        <Button onClick={() => setShowCompleteProfileModal(true)} variant="destructive">
                            Complete Profile Now
                        </Button>
                    )}
                </div>
            )}
        </CardContent>
    </Card>
  );
};
