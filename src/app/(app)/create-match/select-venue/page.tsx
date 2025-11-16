'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { runSuggestVenues } from '@/app/actions/ai-actions';
import type { Venue } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2 } from 'lucide-react';
import VenueSuggestionCard from '@/components/venue-suggestion-card';
import { Skeleton } from '@/components/ui/skeleton';

function VenueSelector() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [venues, setVenues] = useState<Venue[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const matchDetails = {
        sport: searchParams.get('sportName') || '',
        city: searchParams.get('city') || '',
        date: searchParams.get('date') || '',
        time: searchParams.get('time') || '',
        duration: searchParams.get('duration') || '90',
        pmsEnabled: searchParams.get('pmsEnabled') === 'true',
        matchType: searchParams.get('matchType') || 'public',
        skillLevel: searchParams.get('skillLevel') || 'All Levels',
        isPublic: searchParams.get('isPublic') === 'true',
        description: searchParams.get('description') || '',
        requiredRoles: JSON.parse(searchParams.get('requiredRoles') || '{}'),
        maxParticipants: searchParams.get('maxParticipants') || '2',
    };

    useEffect(() => {
        if (matchDetails.sport && matchDetails.city) {
            setLoading(true);
            runSuggestVenues(matchDetails.sport, matchDetails.city)
                .then(suggestedVenues => {
                    setVenues(suggestedVenues);
                    if (suggestedVenues.length === 0) {
                        setError('No suitable venues found. Try different criteria.');
                    }
                })
                .catch(() => {
                    setError('Failed to load venues. Please try again.');
                })
                .finally(() => {
                    setLoading(false);
                });
        }
    }, [matchDetails.sport, matchDetails.city]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold font-headline">Select a Venue (Step 2 of 3)</h1>
                    <p className="text-muted-foreground">Here are the top AI-powered suggestions for your {matchDetails.sport} match.</p>
                </div>
                <Button variant="outline" onClick={() => router.back()}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Details
                </Button>
            </div>

            {loading && (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[...Array(3)].map((_, i) => (
                        <Card key={i}>
                            <Skeleton className="h-[200px] w-full" />
                            <CardHeader>
                                <Skeleton className="h-6 w-3/4" />
                                <Skeleton className="h-4 w-1/2" />
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <Skeleton className="h-10 w-full" />
                                <Skeleton className="h-10 w-full" />
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {!loading && error && (
                <Card>
                    <CardHeader>
                        <CardTitle>Something went wrong</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-destructive">{error}</p>
                    </CardContent>
                </Card>
            )}

            {!loading && !error && venues.length > 0 && (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {venues.map(venue => (
                        <VenueSuggestionCard key={venue.id} venue={venue} matchDetails={matchDetails} />
                    ))}
                </div>
            )}
        </div>
    );
}

export default function SelectVenuePage() {
    return (
        <Suspense fallback={<Loader2 className="mx-auto my-10 h-10 w-10 animate-spin" />}>
            <VenueSelector />
        </Suspense>
    );
}
