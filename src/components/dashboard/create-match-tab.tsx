
'use client';
import { useState } from "react";
import { useAuth } from "@/context/auth-provider";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2 } from "lucide-react";

export const CreateMatchTab = ({ showMessage }: { showMessage: (msg: string, type?: string) => void }) => {
  const { user } = useAuth();
  const [sport, setSport] = useState('');
  const [city, setCity] = useState('');
  const [venue, setVenue] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [duration, setDuration] = useState('60');
  const [matchType, setMatchType] = useState('public');
  const [skillLevelRequired, setSkillLevelRequired] = useState('Beginner');
  const [isPMS, setIsPMS] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
        showMessage('You must be logged in to create a match.', 'error');
        return;
    }
    setLoading(true);
    try {
      const matchesCollectionRef = collection(db, `matches`);
      await addDoc(matchesCollectionRef, {
        sport,
        city,
        venue,
        date: date,
        time,
        duration: parseInt(duration),
        matchType,
        skillLevelRequired,
        isPMS,
        creatorId: user.uid,
        status: 'open',
        totalFee: 500, // Dummy fee
        participants: [{ userId: user.uid, paid: true, attendanceStatus: 'pending' }],
        createdAt: serverTimestamp(),
      });
      showMessage('Match created successfully!', 'success');
      // Reset form
      setSport('');
      setCity('');
      setVenue('');
      setDate('');
      setTime('');
      setDuration('60');
      setMatchType('public');
      setSkillLevelRequired('Beginner');
      setIsPMS(false);
    } catch (error) {
      console.error("Error creating match:", error);
      showMessage('Failed to create match.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
          <CardTitle className="font-headline">Create New Match</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
                <div>
                    <Label>Sport</Label>
                    <Input type="text" value={sport} onChange={(e) => setSport(e.target.value)}
                        placeholder="e.g., Padel, Football" required />
                </div>
                <div>
                    <Label>City</Label>
                    <Input type="text" value={city} onChange={(e) => setCity(e.target.value)}
                        placeholder="e.g., Lahore" required />
                </div>
            </div>
          
            <div>
                <Label>Venue (Dummy)</Label>
                <Input type="text" value={venue} onChange={(e) => setVenue(e.target.value)}
                    placeholder="e.g., Sports Complex Arena" required />
            </div>
            
            <div className="grid md:grid-cols-2 gap-4">
                <div>
                    <Label>Date</Label>
                    <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
                </div>
                <div>
                    <Label>Time</Label>
                    <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
                <div>
                    <Label>Duration (mins)</Label>
                    <Select value={duration} onValueChange={setDuration}>
                        <SelectTrigger><SelectValue/></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="60">60</SelectItem>
                            <SelectItem value="90">90</SelectItem>
                            <SelectItem value="120">120</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                 <div>
                    <Label>Match Type</Label>
                    <Select value={matchType} onValueChange={setMatchType}>
                        <SelectTrigger><SelectValue/></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="public">Public</SelectItem>
                            <SelectItem value="private">Private</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
        
          {matchType === 'public' && (
            <div>
              <Label>Required Skill Level</Label>
              <Select value={skillLevelRequired} onValueChange={setSkillLevelRequired}>
                  <SelectTrigger><SelectValue/></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Beginner">Beginner</SelectItem>
                    <SelectItem value="Intermediate">Intermediate</SelectItem>
                    <SelectItem value="Pro">Pro</SelectItem>
                    <SelectItem value="National">National</SelectItem>
                  </SelectContent>
              </Select>
            </div>
          )}
          <div className="flex items-center space-x-2 pt-2">
            <Checkbox id="isPMS" checked={isPMS} onCheckedChange={(checked) => setIsPMS(checked as boolean)} />
            <Label htmlFor="isPMS" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Enable Protected Match Status (2% of total match amount)
            </Label>
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? <Loader2 className="animate-spin" /> : 'Create Match'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
