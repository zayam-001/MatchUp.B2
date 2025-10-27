
'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { collection, query, where, onSnapshot, Timestamp } from 'firebase/firestore';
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


export default function MyMatchesPage() {
    const { user, loading: authLoading } = useAuth();
    const { toast } = useToast();
    const [matches, setMatches] = useState<Match[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('upcoming');

    useEffect(() => {
        if (authLoading) {
            setLoading(true);
            return;
        }
        if (!user) {
            setLoading(false);
            return;
        }

        const matchesQuery = query(
            collection(db, 'matches'), 
            where('participants', 'array-contains', user.uid)
        );

        const unsubscribe = onSnapshot(matchesQuery,
            (snapshot) => {
                const fetchedMatches = snapshot.docs.map(doc => {
                    const data = doc.data();
                    // Firestore timestamps need to be converted to JS Dates
                    if (data.dateTime && data.dateTime instanceof Timestamp) {
                         data.dateTime = data.dateTime.toDate().toISOString();
                    }
                    return { id: doc.id, ...data } as Match;
                });

                setMatches(fetchedMatches.sort((a,b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime()));
                setLoading(false);
            },
            (error) => {
                console.error("Error fetching user's matches:", error);
                 if (error instanceof FirebaseError) {
                    if (error.code === 'unavailable') {
                        toast({
                            variant: 'destructive',
                            title: 'You are offline',
                            description: 'Could not load your matches. Please check your connection.',
                        });
                    } else {
                        toast({
                            variant: 'destructive',
                            title: 'Error Loading Matches',
                            description: 'A database error occurred. Please check console for details.',
                        });
                    }
                }
                setLoading(false);
            }
        );

        return () => unsubscribe();
    }, [user, authLoading, toast]);

    const filteredMatches = useMemo(() => {
        if (!user) return [];
        return matches.filter(match => {
            const matchDate = new Date(match.dateTime);
            const now = new Date();
            if (activeTab === 'upcoming') {
                return match.status === 'upcoming' && matchDate > now;
            }
            if (activeTab === 'completed') {
                return match.status === 'completed' || (match.status === 'upcoming' && matchDate <= now);
            }
             if (activeTab === 'cancelled') {
                return match.status === 'cancelled';
            }
            return false;
        });
    }, [matches, activeTab, user]);


    const renderTable = (data: Match[], emptyMessage: string) => (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Sport & Venue</TableHead>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Players</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {loading ? (
                    <TableRow>
                        <TableCell colSpan={5} className="h-48 text-center">
                            <Loader2 className="mx-auto h-8 w-8 animate-spin" />
                            <p className="mt-2 text-muted-foreground">Loading your matches...</p>
                        </TableCell>
                    </TableRow>
                ) : !user ? (
                     <TableRow>
                        <TableCell colSpan={5} className="h-48 text-center">
                          <h3 className="text-lg font-semibold">Please log in to see your matches.</h3>
                        </TableCell>
                    </TableRow>
                ) : data.length === 0 ? (
                    <TableRow>
                        <TableCell colSpan={5} className="h-48 text-center">
                          <h3 className="text-lg font-semibold">{emptyMessage}</h3>
                           <Button asChild className="mt-4">
                                <Link href="/join-match">
                                <PlusCircle className="mr-2 h-4 w-4" />
                                    Join a Match
                                </Link>
                            </Button>
                        </TableCell>
                    </TableRow>
                ) : (
                    data.map(match => (
                        <TableRow key={match.id}>
                            <TableCell className="font-medium">
                                <div>{match.sportName}</div>
                                <div className="text-xs text-muted-foreground">{match.venue}</div>
                            </TableCell>
                            <TableCell>{match.dateTime ? format(new Date(match.dateTime), 'PPp') : 'N/A'}</TableCell>
                            <TableCell>{match.participants.length} / {match.maxParticipants}</TableCell>
                            <TableCell>
                                 <Badge variant={
                                    match.status === 'cancelled' ? 'destructive' :
                                    match.status === 'completed' ? 'secondary' :
                                    'default'
                                }>
                                    {match.status}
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
    )

    return (
        <div className="space-y-8">
             <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold font-headline">My Matches</h1>
                    <p className="text-muted-foreground">A record of all your games, both past and upcoming.</p>
                </div>
                <Button asChild>
                    <Link href="/create-match">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Create a Match
                    </Link>
                </Button>
            </div>


            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
                    <TabsTrigger value="completed">Completed</TabsTrigger>
                    <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
                </TabsList>
            
                <Card className="mt-4">
                    <CardContent className="pt-6">
                        <TabsContent value="upcoming">
                           {renderTable(filteredMatches, "You have no upcoming matches.")}
                        </TapsContent>
                        <TabsContent value="completed">
                           {renderTable(filteredMatches, "You have no completed matches.")}
                        </TabsContent>
                         <TabsContent value="cancelled">
                           {renderTable(filteredMatches, "You have no cancelled matches.")}
                        </TabsContent>
                    </CardContent>
                </Card>
            </Tabs>
        </div>
    );
}
