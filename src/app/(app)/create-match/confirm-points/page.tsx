
'use client';

import { Suspense, useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Calendar, Tag, Trophy, AlertTriangle, Users, MapPin, Info, Globe, Lock } from 'lucide-react';
import { format } from 'date-fns';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { createMatch } from '@/actions/ai-actions';
import { useToast } from '@/hooks/use-toast';
import type { Match } from '@/lib/types';
import { useAuth } from '@/context/auth-provider';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

function ConfirmPointsContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { user, userProfile } = useAuth();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [formattedDate, setFormattedDate] = useState('');

    const isCompetitive = searchParams.get('matchType') === 'Competitive';
    const COMPETITIVE_MATCH_COST = 250;

    const matchDetails = {
        sportName: searchParams.get('sportName') || '',
        location: searchParams.get('location') || '',
        venue: searchParams.get('venue') || '',
        dateTime: searchParams.get('date') ? new Date(searchParams.get('date')!).toISOString() : new Date().toISOString(),
        time: searchParams.get('time') || '',
        maxParticipants: Number(searchParams.get('maxParticipants')) || 2,
        skillLevel: searchParams.get('skillLevel') as Match['skillLevel'] || 'All Levels',
        matchType: searchParams.get('matchType') as 'Friendly' | 'Competitive' || 'Friendly',
        isPublic: searchParams.get('isPublic') === 'true',
        description: searchParams.get('description') || '',
    };
    
    useEffect(() => {
        if (matchDetails.dateTime && matchDetails.time) {
            const date = new Date(matchDetails.dateTime);
            const [hours, minutes] = matchDetails.time.split(':');
            date.setHours(parseInt(hours, 10));
            date.setMinutes(parseInt(minutes, 10));
            setFormattedDate(format(date, 'EEEE, d MMMM yyyy, p'));
        }
    }, [matchDetails.dateTime, matchDetails.time]);


    const currentPoints = userProfile?.matchPoints || 0;
    const hasEnoughPoints = currentPoints >= COMPETITIVE_MATCH_COST;

    const handleConfirm = async () => {
        if (!user) {
             toast({
                variant: "destructive",
                title: "Authentication Error",
                description: "You must be logged in to create a match."
            });
            router.push('/login');
            return;
        }
        if (isCompetitive && !hasEnoughPoints) {
            toast({
                variant: "destructive",
                title: "Insufficient MatchPoints",
                description: "You don't have enough points to create a competitive match."
            });
            return;
        }

        setLoading(true);

        try {
            // Combine date and time for the final dateTime
            const date = new Date(matchDetails.dateTime);
            const [hours, minutes] = matchDetails.time.split(':');
            date.setHours(parseInt(hours, 10));
            date.setMinutes(parseInt(minutes, 10));

            const finalMatchData = {
                ...matchDetails,
                dateTime: date.toISOString(),
            };

            const { matchId } = await createMatch(finalMatchData, user.uid, isCompetitive ? COMPETITIVE_MATCH_COST : 0);
            
            toast({
                title: isCompetitive ? "Competitive Match Created!" : "Friendly Match Created!",
                description: isCompetitive ? `${COMPETITIVE_MATCH_COST} MatchPoints have been deducted.` : "Your match is now live."
            });
            
            const confirmationParams = new URLSearchParams();
            confirmationParams.set('isPrivate', (!matchDetails.isPublic).toString());
            confirmationParams.set('sportName', matchDetails.sportName);
            confirmationParams.set('matchId', matchId);

            router.push(`/create-match/confirmation?${confirmationParams.toString()}`);

        } catch (error) {
            console.error("Failed to create match:", error);
            const errorMessage = error instanceof Error ? error.message : "There was a problem saving your match. Please try again.";
            toast({
                variant: "destructive",
                title: "Error creating match",
                description: errorMessage,
            });
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold font-headline">Confirm Match (Step 3 of 3)</h1>
                    <p className="text-muted-foreground">Review the details and confirm your match creation.</p>
                </div>
                 <Button variant="outline" onClick={() => router.back()} disabled={loading}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Venues
                </Button>
            </div>
            <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="font-headline">Match Summary</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm">
                             <div className="flex items-center gap-3">
                                <Tag className="h-5 w-5 text-primary flex-shrink-0" />
                                <div className="flex flex-col">
                                    <p className="font-semibold">{matchDetails.sportName}</p>
                                    <p className="text-muted-foreground">{matchDetails.matchType} Match</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <MapPin className="h-5 w-5 text-primary flex-shrink-0" />
                                <div className="flex flex-col">
                                    <p className="font-semibold">{matchDetails.venue}</p>
                                    <p className="text-muted-foreground">{matchDetails.location}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <Calendar className="h-5 w-5 text-primary flex-shrink-0" />
                                <div>
                                    {formattedDate ? <p className="font-semibold">{formattedDate}</p> : <Skeleton className="h-5 w-40" />}
                                </div>
                            </div>
                             <div className="flex items-center gap-3">
                                <Users className="h-5 w-5 text-primary flex-shrink-0" />
                                <div className="flex flex-col">
                                     <p className="font-semibold">{matchDetails.maxParticipants} Players</p>
                                    <p className="text-muted-foreground">Skill: {matchDetails.skillLevel}</p>
                                </div>
                            </div>
                             <div className="flex items-center gap-3">
                                {matchDetails.isPublic ? <Globe className="h-5 w-5 text-primary flex-shrink-0" /> : <Lock className="h-5 w-5 text-primary flex-shrink-0" />}
                                <div className="flex flex-col">
                                     <p className="font-semibold">{matchDetails.isPublic ? 'Public Match' : 'Private Match'}</p>
                                     <p className="text-muted-foreground">{matchDetails.isPublic ? 'Visible to everyone' : 'Invite only'}</p>
                                </div>
                            </div>
                             {matchDetails.description && <div className="flex items-start gap-3">
                                <Info className="h-5 w-5 text-primary flex-shrink-0" />
                                <div className="flex flex-col">
                                     <p className="font-semibold">Description</p>
                                     <p className="text-muted-foreground">{matchDetails.description}</p>
                                </div>
                            </div>}
                        </CardContent>
                    </Card>
                </div>
                <div>
                     {isCompetitive ? (
                         <Card>
                            <CardHeader>
                                <CardTitle className="font-headline">Points Confirmation</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-muted-foreground">Your Current Balance</span>
                                    <span className="font-bold flex items-center gap-1"><Trophy className="h-4 w-4 text-yellow-400"/> {currentPoints.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-muted-foreground">Match Cost</span>
                                    <span className="font-bold">- {COMPETITIVE_MATCH_COST.toLocaleString()}</span>
                                </div>
                                <Separator />
                                <div className="flex justify-between items-center font-bold text-base">
                                    <span>Remaining Balance</span>
                                    <span className="flex items-center gap-1">
                                        <Trophy className="h-4 w-4 text-yellow-400"/> {(currentPoints - COMPETITIVE_MATCH_COST).toLocaleString()}
                                    </span>
                                </div>
                                {!hasEnoughPoints && (
                                    <Alert variant="destructive">
                                        <AlertTriangle className="h-4 w-4" />
                                        <AlertTitle>Not Enough Points</AlertTitle>
                                        <AlertDescription>
                                        You do not have enough MatchPoints to create this competitive match.
                                        </AlertDescription>
                                    </Alert>
                                )}
                                <Button onClick={handleConfirm} className="w-full bg-accent" disabled={loading || !hasEnoughPoints}>
                                    {loading ? <Skeleton className="h-5 w-48" /> : `Confirm & Spend ${COMPETITIVE_MATCH_COST} Points`}
                                </Button>
                            </CardContent>
                        </Card>
                     ) : (
                         <Card>
                             <CardHeader>
                                <CardTitle className="font-headline">Create Friendly Match</CardTitle>
                                <CardDescription>No MatchPoints will be deducted for a friendly match.</CardDescription>
                             </Header>
                             <CardContent>
                                 <Button onClick={handleConfirm} className="w-full bg-accent" disabled={loading}>
                                     {loading ? <Skeleton className="h-5 w-32" /> : 'Confirm & Create Match'}
                                 </Button>
                             </CardContent>
                         </Card>
                     )}
                </div>
            </div>
        </div>
    )
}


export default function ConfirmPointsPage() {
    return (
        <Suspense>
            <ConfirmPointsContent />
        </Suspense>
    );
}
