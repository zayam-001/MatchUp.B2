
'use client';

import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Match } from '@/lib/types';
import MatchCard from '@/components/match-card';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CITIES } from '@/lib/location-data';
import { Frown } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { matches as dummyMatches } from '@/lib/placeholder-data';

export default function JoinMatchPage() {
    // const [matches, setMatches] = useState<Match[]>([]);
    // const [loading, setLoading] = useState(true);
    const [matches, setMatches] = useState<Match[]>(dummyMatches);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCity, setSelectedCity] = useState('All');
    const [selectedSport, setSelectedSport] = useState('All');

    const sportsList = ["Table Tennis", "Badminton", "Padel", "Pickleball", "Football", "Cricket", "Snooker"];

    /*
    useEffect(() => {
        setLoading(true);
        // This query is now simplified to use only the new `isPublicAndUpcoming` field.
        // The `orderBy` clause is removed to avoid needing a composite index.
        const baseQuery = query(
            collection(db, 'matches'),
            where('isPublicAndUpcoming', '==', true)
        );

        const unsubscribe = onSnapshot(baseQuery, (snapshot) => {
            const fetchedMatches = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Match));
            // Sort on the client-side after fetching
            const sortedMatches = fetchedMatches.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
            setMatches(sortedMatches);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching matches:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);
    */

    const filteredMatches = matches.filter(match => {
        const matchesSearch = searchTerm.toLowerCase()
            ? match.sport.toLowerCase().includes(searchTerm.toLowerCase()) ||
              match.venue.toLowerCase().includes(searchTerm.toLowerCase())
            : true;

        const matchesCity = selectedCity === 'All' || match.city === selectedCity;
        const matchesSport = selectedSport === 'All' || match.sport === selectedSport;

        return matchesSearch && matchesCity && matchesSport && match.matchType === 'public';
    });

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold font-headline">Join a Match</h1>
                <p className="text-muted-foreground">Find and join public matches organized by the community.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input
                    placeholder="Search by sport or venue..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="md:col-span-1"
                />
                <Select value={selectedCity} onValueChange={setSelectedCity}>
                    <SelectTrigger>
                        <SelectValue placeholder="Filter by city" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="All">All Cities</SelectItem>
                        {CITIES.map(city => (
                            <SelectItem key={city} value={city}>{city}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                 <Select value={selectedSport} onValueChange={setSelectedSport}>
                    <SelectTrigger>
                        <SelectValue placeholder="Filter by sport" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="All">All Sports</SelectItem>
                        {sportsList.map(sport => (
                            <SelectItem key={sport} value={sport}>{sport}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
            
            {loading ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {[...Array(8)].map((_, i) => (
                        <Card key={i} className="space-y-4 p-4">
                            <div className="flex justify-between items-center">
                                <Skeleton className="h-6 w-2/4" />
                                <Skeleton className="h-6 w-1/4" />
                            </div>
                            <Skeleton className="h-4 w-3/4" />
                            <Skeleton className="h-4 w-1/2" />
                            <Separator />
                            <div className="flex justify-between">
                                <Skeleton className="h-5 w-20" />
                                <Skeleton className="h-5 w-20" />
                            </div>
                             <Skeleton className="h-10 w-full" />
                        </Card>
                    ))}
                </div>
            ) : filteredMatches.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredMatches.map(match => (
                        <MatchCard key={match.id} match={match} />
                    ))}
                </div>
            ) : (
                 <div className="text-center py-16">
                    <Frown className="mx-auto h-16 w-16 text-muted-foreground" />
                    <h3 className="mt-4 text-lg font-semibold">No Matches Found</h3>
                    <p className="mt-2 text-sm text-muted-foreground">
                        No public matches fit your criteria. Why not create one?
                    </p>
                    <Button asChild className="mt-6">
                        <Link href="/create-match">Create a Match</Link>
                    </Button>
                </div>
            )}
        </div>
    );
}

// Dummy card for skeleton loading
const Card = ({ className, children }: { className?: string, children: React.ReactNode }) => (
    <div className={`rounded-lg border bg-card text-card-foreground shadow-sm ${className}`}>
        {children}
    </div>
);
const Separator = () => <hr className="border-border" />;
