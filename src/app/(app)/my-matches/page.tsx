
'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

type MatchWithId = Match & { id: string };

export default function MyMatchesPage() {
    const { user, loading: authLoading } = useAuth();
    const { toast } = useToast();
    const [matches, setMatches] = useState<MatchWithId[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('all');

    useEffect(() => {
        if (authLoading) {
            setLoading(true);
            return;
        }
        if (!user) {
            setLoading(false);
            return;
        }

        // The query now requires an index on `participants` array and `date`.
        // Firestore will provide a link to create this index in the console error.
        const matchesQuery = query(
            collection(db, 'matches'), 
            where('participants', 'array-contains', user.uid)
        );

        const unsubscribe = onSnapshot(matchesQuery,
            (snapshot) => {
                const fetchedMatches = snapshot.docs.map(doc => {
                    const data = doc.data() as Match;
                    // Ensure date is a string for consistent sorting
                    if (data.date && typeof data.date === 'object' && 'toDate' in data.date) {
                         data.date = (data.date as any).toDate().toISOString();
                    }
                    return { id: doc.id, ...data };
                });

                setMatches(fetchedMatches.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
                setLoading(false);
            },
            (error) => {
                console.error("Error fetching user's matches:", error);
                 if (error instanceof FirebaseError && error.code === 'permission-denied') {
                     toast({
                        variant: 'destructive',
                        title: 'Permissions Error',
                        description: 'Could not load matches. Check Firestore rules.',
                    });
                } else if (error instanceof FirebaseError && error.code === 'unauthenticated') {
                    toast({
                        variant: 'destructive',
                        title: 'Authentication Error',
                        description: 'You must be logged in to view your matches.',
                    });
                } else if (error instanceof FirebaseError && error.code === 'failed-precondition') {
                    toast({
                        variant: 'destructive',
                        title: 'Missing Index',
                        description: 'A database index is required for this query. Please check the console for a link to create it.',
                    });
                }
                setLoading(false);
            }
        );

        return () => unsubscribe();
    }, [user, authLoading, toast]);

    const filteredMatches = useMemo(() => {
        if (!user) return [];
        if (activeTab === 'created') {
            return matches.filter(match => match.creatorId === user.uid);
        }
        if (activeTab === 'joined') {
            return matches.filter(match => match.creatorId !== user.uid);
        }
        return matches;
    }, [matches, activeTab, user]);


    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold font-headline">My Matches</h1>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="all">All Matches</TabsTrigger>
                    <TabsTrigger value="created">Created by Me</TabsTrigger>
                    <TabsTrigger value="joined">Joined by Me</TabsTrigger>
                </TabsList>
            
                <Card className="mt-4">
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
                                ) : !user ? (
                                     <TableRow>
                                        <TableCell colSpan={6} className="h-48 text-center">
                                          <h3 className="text-lg font-semibold">Please log in to see your matches.</h3>
                                        </TableCell>
                                    </TableRow>
                                ) : filteredMatches.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="h-48 text-center">
                                          <h3 className="text-lg font-semibold">
                                            {activeTab === 'all' && "You haven't created or joined any matches yet."}
                                            {activeTab === 'created' && "You haven't created any matches yet."}
                                            {activeTab === 'joined' && "You haven't joined any matches yet."}
                                          </h3>
                                           <Button asChild className="mt-4">
                                                <Link href="/create-match">
                                                <PlusCircle className="mr-2 h-4 w-4" />
                                                    Create a Match
                                                </Link>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredMatches.map(match => (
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
                                                 <Badge variant={
                                                    match.status === 'cancelled' ? 'destructive' :
                                                    match.status === 'completed' ? 'secondary' :
                                                    match.status === 'full' ? 'destructive' :
                                                    'default'
                                                }>
                                                    {match.status || 'upcoming'}
                                                </Badge>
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
            </Tabs>
        </div>
    );
}
