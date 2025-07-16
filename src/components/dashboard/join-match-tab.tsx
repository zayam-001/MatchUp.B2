
'use client';

import { useState, useEffect } from "react";
import { useAuth } from "@/context/auth-provider";
import { collection, query, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "../ui/badge";
import { FirebaseError } from "firebase/app";

export const JoinMatchTab = ({ showMessage }: { showMessage: (msg: string, type?: string) => void }) => {
    const { user } = useAuth();
    const [publicMatches, setPublicMatches] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterSport, setFilterSport] = useState('');
    const [filterCity, setFilterCity] = useState('');
    const [filterSkill, setFilterSkill] = useState('all');

    useEffect(() => {
        if (!db) {
            setLoading(false);
            return;
        }
        const matchesRef = collection(db, `matches`);
        const q = query(matchesRef);

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const matchesData = snapshot.docs
                .map(doc => ({ id: doc.id, ...doc.data() }))
                .filter(match => match.matchType === 'public' && match.status === 'open' && match.creatorId !== user?.uid);
            setPublicMatches(matchesData);
            setLoading(false);
        }, (error) => {
            if (error instanceof FirebaseError && error.code === 'unavailable') {
                console.log("Could not fetch public matches: client is offline.");
                showMessage("You are offline. Public matches cannot be loaded.", 'default');
            } else {
                console.error("Error fetching public matches:", error);
                showMessage("Failed to load public matches.", 'error');
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user?.uid, showMessage]);

    const handleJoinMatch = async (matchId: string, participants: any[]) => {
        if (!db || !user) return;

        if (participants && participants.some(p => p.userId === user.uid)) {
            showMessage("You have already joined this match!", 'info');
            return;
        }

        try {
            const matchDocRef = doc(db, `matches`, matchId);
            const updatedParticipants = [...(participants || []), { userId: user.uid, paid: true, attendanceStatus: 'pending' }];
            await updateDoc(matchDocRef, { participants: updatedParticipants });
            showMessage('Successfully joined the match!', 'success');
        } catch (error) {
            console.error("Error joining match:", error);
            showMessage('Failed to join match.', 'error');
        }
    };

    const filteredMatches = publicMatches.filter(match => {
        return (filterSport ? match.sport.toLowerCase().includes(filterSport.toLowerCase()) : true) &&
               (filterCity ? match.city.toLowerCase().includes(filterCity.toLowerCase()) : true) &&
               (filterSkill !== 'all' ? match.skillLevelRequired === filterSkill : true);
    });

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Join a Public Match</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="border p-4 rounded-lg">
                    <h3 className="text-lg font-semibold mb-4">Filters</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <Label>Sport</Label>
                            <Input type="text" value={filterSport} onChange={(e) => setFilterSport(e.target.value)}
                                placeholder="e.g., Padel" />
                        </div>
                        <div>
                            <Label>City</Label>
                            <Input type="text" value={filterCity} onChange={(e) => setFilterCity(e.target.value)}
                                placeholder="e.g., Lahore" />
                        </div>
                        <div>
                            <Label>Skill Level</Label>
                            <Select value={filterSkill} onValueChange={setFilterSkill}>
                                <SelectTrigger><SelectValue placeholder="Any"/></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Any</SelectItem>
                                    <SelectItem value="Beginner">Beginner</SelectItem>
                                    <SelectItem value="Intermediate">Intermediate</SelectItem>
                                    <SelectItem value="Pro">Pro</SelectItem>
                                    <SelectItem value="National">National</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-48 w-full" />)}
                    </div>
                ) : filteredMatches.length === 0 ? (
                     <div className="text-center py-10">
                        <p className="text-muted-foreground">No public matches match your criteria.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredMatches.map(match => (
                            <Card key={match.id}>
                                <CardHeader>
                                    <CardTitle>{match.sport}</CardTitle>
                                    <CardDescription>{match.venue}</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm">Date: {new Date(match.date).toLocaleDateString()}, Time: {match.time}</p>
                                    <p className="text-sm">Skill: <Badge variant="outline">{match.skillLevelRequired}</Badge></p>
                                    <p className="text-sm">PMS: <Badge variant={match.isPMS ? "default" : "secondary"}>{match.isPMS ? 'Yes' : 'No'}</Badge></p>
                                    <p className="text-xs text-muted-foreground mt-2">Participants: {match.participants ? match.participants.length : 0}</p>
                                    <Button
                                        onClick={() => handleJoinMatch(match.id, match.participants)}
                                        className="w-full mt-4"
                                    >
                                        Join Match (Dummy Pay)
                                    </Button>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
};
