
'use client';

import { Suspense, useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Calendar, Clock, MapPin, Tag, Trophy, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { createMatch } from '@/app/actions/ai-actions';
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

    const COMPETITIVE_MATCH_COST = 250;

    const matchDetails = {
        sportName: searchParams.get('sportName') || '',
        location: searchParams.get('location') || '',
        venue: searchParams.get('venue') || '',
        dateTime: searchParams.get('dateTime') || new Date().toISOString(),
        maxParticipants: Number(searchParams.get('maxParticipants')) || 2,
        skillLevel: searchParams.get('skillLevel') as Match['skillLevel'] || 'All Levels',
        matchType: searchParams.get('matchType') as 'Friendly' | 'Competitive' || 'Friendly',
        isPublic: searchParams.get('isPublic') === 'true',
        description: searchParams.get('description') || '',
        requiredRoles: JSON.parse(searchParams.get('requiredRoles') || '{}'),
    };
    
    useEffect(() => {
        if (matchDetails.dateTime) {
            setFormattedDate(format(new Date(matchDetails.dateTime), 'EEEE, d MMMM yyyy, p'));
        }
    }, [matchDetails.dateTime]);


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
        if (!hasEnoughPoints) {
            toast({
                variant: "destructive",
                title: "Insufficient MatchPoints",
                description: "You don't have enough points to create a competitive match."
            });
            return;
        }

        setLoading(true);

        try {
            const { matchId } = await createMatch(matchDetails, user.uid, COMPETITIVE_MATCH_COST);
            
            toast({
                title: "Competitive Match Created!",
                description: `${COMPETITIVE_MATCH_COST} MatchPoints have been deducted.`
            });
            
            const confirmationParams = new URLSearchParams();
            confirmationParams.set('isPrivate', (!matchDetails.isPublic).toString());
            confirmationParams.set('sportName', matchDetails.sportName);
            confirmationParams.set('matchId', matchId);

            router.push(`/create-match/confirmation?${confirmationParams.toString()}`);

        } catch (error) {
            console.error("Failed to create competitive match:", error);
            const errorMessage = error instanceof Error ? error.message : "There was a problem saving your match. Please try again.";
            toast({
                variant: "destructive",
                title: "Error creating match",
                description: errorMessage,
            })
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold font-headline">Confirm Competitive Match</h1>
                    <p className="text-muted-foreground">Review and confirm to spend your MatchPoints.</p>
                </div>
                 <Button variant="outline" onClick={() => router.back()} disabled={loading}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Form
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
                                <Tag className="h-5 w-5 text-primary" />
                                <div>
                                    <p className="font-semibold">{matchDetails.sportName}</p>
                                    <p className="text-muted-foreground">{matchDetails.matchType} Match</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <MapPin className="h-5 w-5 text-primary" />
                                <div>
                                    <p className="font-semibold">{matchDetails.venue}</p>
                                    <p className="text-muted-foreground">{matchDetails.location}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <Calendar className="h-5 w-5 text-primary" />
                                <div>
                                    {formattedDate ? (
                                        <p className="font-semibold">{formattedDate}</p>
                                    ) : (
                                        <Skeleton className="h-5 w-40" />
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
                <div>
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
                                {loading ? <Skeleton className="h-5 w-32" /> : `Confirm & Spend ${COMPETITIVE_MATCH_COST} Points`}
                            </Button>
                        </CardContent>
                    </Card>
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
