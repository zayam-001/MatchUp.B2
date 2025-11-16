
'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { runSuggestVenues } from '@/actions/ai-actions';
import type { Venue } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2, MapPin } from 'lucide-react';
import VenueSuggestionCard from '@/components/venue-suggestion-card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

function VenueSelector() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [venues, setVenues] = useState<Venue[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [manualVenue, setManualVenue] = useState({ name: '', location: '', pin: '' });

    const matchDetails = {
        sport: searchParams.get('sport') || '',
        city: searchParams.get('city') || '',
        date: searchParams.get('date') || '',
        time: searchParams.get('time') || '',
        duration: searchParams.get('duration') || '90',
        pmsEnabled: searchParams.get('pmsEnabled') === 'true',
        matchType: searchParams.get('matchType') || 'Friendly',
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
                         setError('No AI-suggested venues found. You can add one manually.');
                    }
                })
                .catch(() => {
                    setError('Failed to load venue suggestions. Please try adding one manually.');
                })
                .finally(() => {
                    setLoading(false);
                });
        }
    }, [matchDetails.sport, matchDetails.city]);

    const handleManualSubmit = () => {
        if (!manualVenue.name || !manualVenue.location) {
            setError('Please provide a name and location for the manual venue.');
            return;
        }

        const params = new URLSearchParams({
            ...matchDetails,
            venue: manualVenue.name,
            location: manualVenue.location,
            // We can pass the pin location along as well, though it's not used yet
            pin: manualVenue.pin, 
        });

        router.push(`/create-match/confirm-points?${params.toString()}`);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold font-headline">Select a Venue (Step 2 of 3)</h1>
                    <p className="text-muted-foreground">Choose an AI-suggested venue or add your own.</p>
                </div>
                <Button variant="outline" onClick={() => router.back()}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Details
                </Button>
            </div>

            <Tabs defaultValue="suggestions" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="suggestions">AI Suggestions</TabsTrigger>
                    <TabsTrigger value="manual">Enter Manually</TabsTrigger>
                </TabsList>
                <TabsContent value="suggestions">
                    {loading && (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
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

                    {!loading && error && venues.length === 0 && (
                        <Card className="mt-4">
                            <CardHeader>
                                <CardTitle>No Suggestions Found</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-destructive">{error} Switch to the "Enter Manually" tab.</p>
                            </CardContent>
                        </Card>
                    )}

                    {!loading && venues.length > 0 && (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
                            {venues.map(venue => (
                                <VenueSuggestionCard key={venue.id} venue={venue} matchDetails={matchDetails} />
                            ))}
                        </div>
                    )}
                </TabsContent>
                <TabsContent value="manual">
                    <Card className="mt-4">
                        <CardHeader>
                            <CardTitle>Add Your Own Venue</CardTitle>
                            <CardDescription>If you can't find your venue, add its details here.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             {error && <p className="text-sm text-destructive">{error}</p>}
                            <div className="space-y-2">
                                <Label htmlFor="manual-venue-name">Venue Name</Label>
                                <Input 
                                    id="manual-venue-name" 
                                    placeholder="e.g., Local Community Park"
                                    value={manualVenue.name}
                                    onChange={(e) => setManualVenue(prev => ({...prev, name: e.target.value}))}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="manual-venue-location">Address or Area</Label>
                                <Input 
                                    id="manual-venue-location" 
                                    placeholder="e.g., Main Street, Near City Mall"
                                    value={manualVenue.location}
                                    onChange={(e) => setManualVenue(prev => ({...prev, location: e.target.value}))}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="manual-venue-pin">PIN Location (Optional)</Label>
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input 
                                        id="manual-venue-pin" 
                                        className="pl-9"
                                        placeholder="Paste Google Maps link or coordinates"
                                        value={manualVenue.pin}
                                        onChange={(e) => setManualVenue(prev => ({...prev, pin: e.target.value}))}
                                    />
                                </div>
                            </div>
                            <Button className="w-full" onClick={handleManualSubmit}>Next: Confirm Details</Button>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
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
