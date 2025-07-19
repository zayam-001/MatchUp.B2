
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { collectionGroup, query, where, onSnapshot, getDocs, doc, getDoc, Timestamp } from 'firebase/firestore';
import { useAuth } from '@/context/auth-provider';
import { db } from '@/lib/firebase';
import type { Match } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PlusCircle, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { FirebaseError } from 'firebase/app';
import { format } from 'date-fns';

type MatchWithId = Match & { id: string };

export default function MyMatchesPage() {
    const { user, loading: authLoading } = useAuth();
    const { toast } = useToast();
    const [matches, setMatches] = useState<MatchWithId[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            if (!authLoading) setLoading(false);
            return;
        }

        // Query the 'participants' collection group to find all participant documents for the current user.
        const participantsQuery = query(collectionGroup(db, 'participants'), where('__name__', '>', `matches/ /participants/${user.uid}`), where('__name__', '<', `matches/ /participants/${user.uid}~`));
        
        const unsubscribe = onSnapshot(participantsQuery, 
            async (snapshot) => {
                const participantDocs = snapshot.docs;

                // For each participation, fetch the parent match document.
                const matchPromises = participantDocs.map(participantDoc => {
                    const matchRef = doc(db, 'matches', participantDoc.ref.parent.parent!.id);
                    return getDoc(matchRef);
                });
                
                const matchDocs = await Promise.all(matchPromises);

                const fetchedMatches = matchDocs
                    .filter(doc => doc.exists())
                    .map(doc => {
                        const data = doc.data() as Match;
                        // Convert Firestore Timestamps to ISO strings for serialization
                        if (data.date instanceof Timestamp) {
                            data.date = data.date.toDate().toISOString();
                        }
                        return { id: doc.id, ...data };
                    });

                setMatches(fetchedMatches);
                setLoading(false);
            },
            (error) => {
                console.error("Error fetching matches:", error);
                if (error instanceof FirebaseError && error.code === 'unavailable') {
                    toast({
                        variant: 'default',
                        title: 'You are offline',
                        description: 'Could not load your matches. Please check your connection.',
                    });
                } else if (error instanceof FirebaseError && error.code === 'permission-denied') {
                     toast({
                        variant: 'destructive',
                        title: 'Permissions Error',
                        description: 'Could not load matches. Please check Firestore rules.',
                    });
                } else {
                    toast({
                        variant: 'destructive',
                        title: 'Error fetching matches',
                        description: 'There was a problem loading your match list.',
                    });
                }
                setLoading(false);
            }
        );

        return () => unsubscribe();
    }, [user, authLoading, toast]);


    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold font-headline">My Matches</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Matches You've Joined or Created</CardTitle>
                    <CardDescription>A record of all your games, both past and upcoming.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Sport</TableHead>
                                <TableHead>Location</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-48 text-center">
                                        <Loader2 className="mx-auto h-8 w-8 animate-spin" />
                                        <p className="mt-2 text-muted-foreground">Loading your matches...</p>
                                    </TableCell>
                                </TableRow>
                            ) : matches.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-48 text-center">
                                      <h3 className="text-lg font-semibold">You haven't created or joined any matches yet.</h3>
                                       <Button asChild className="mt-4">
                                            <Link href="/create-match">
                                            <PlusCircle className="mr-2 h-4 w-4" />
                                                Create a Match
                                            </Link>
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                matches.map(match => (
                                    <TableRow key={match.id}>
                                        <TableCell className="font-medium">{match.sport}</TableCell>
                                        <TableCell>{match.venue}, {match.city}</TableCell>
                                        <TableCell>
                                            <Badge variant={match.matchType === 'private' ? 'secondary' : 'outline'}>
                                                {match.matchType}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>{match.date ? format(new Date(match.date), 'PP') : 'N/A'}</TableCell>
                                        <TableCell>
                                            <Badge>{match.status || 'upcoming'}</Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="sm" asChild>
                                                <Link href={`/match/${match.id}`}>View</Link>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
