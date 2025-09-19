
'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { useAuth } from '@/context/auth-provider';
import { db } from '@/lib/firebase';
import type { Match, JoinRequest } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PlusCircle, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { FirebaseError } from 'firebase/app';
import { format } from 'date-fns';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cancelJoinRequest } from '@/app/actions/match-actions';

type MatchWithId = Match & { id: string };

export default function MyMatchesPage() {
    const { user, loading: authLoading } = useAuth();
    const { toast } = useToast();
    const [matches, setMatches] = useState<MatchWithId[]>([]);
    const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('all');

    useEffect(() => {
        if (!user) {
            if (!authLoading) setLoading(false);
            return;
        }

        // Listener for matches user is a participant in
        const matchesQuery = query(collection(db, 'matches'), where('participants', 'array-contains', user.uid));
        const unsubscribeMatches = onSnapshot(matchesQuery, (snapshot) => {
            const fetchedMatches = snapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as Match) }));
            setMatches(fetchedMatches.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
            setLoading(false);
        }, (error) => {
            console.error("Error fetching user's matches:", error);
            setLoading(false);
        });

        // Listener for join requests user has made
        const requestsQuery = query(collection(db, 'joinRequests'), where('requestedBy', '==', user.uid));
        const unsubscribeRequests = onSnapshot(requestsQuery, (snapshot) => {
            const fetchedRequests = snapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as JoinRequest) }));
            setJoinRequests(fetchedRequests);
        }, (error) => {
            console.error("Error fetching user's join requests:", error);
        });

        return () => {
            unsubscribeMatches();
            unsubscribeRequests();
        };
    }, [user, authLoading, toast]);
    
    const handleCancelRequest = async (matchId: string, requestId: string) => {
        try {
            await cancelJoinRequest(matchId, requestId);
            toast({ title: 'Request Cancelled', description: 'Your request to join has been withdrawn.' });
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'Could not cancel your request.' });
        }
    };


    const filteredMatches = useMemo(() => {
        if (!user) return [];
        if (activeTab === 'created') return matches.filter(match => match.creatorId === user.uid);
        if (activeTab === 'joined') return matches.filter(match => match.creatorId !== user.uid);
        return matches;
    }, [matches, activeTab, user]);


    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold font-headline">My Matches</h1>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="all">All Matches</TabsTrigger>
                    <TabsTrigger value="created">Created by Me</TabsTrigger>
                    <TabsTrigger value="joined">Joined by Me</TabsTrigger>
                    <TabsTrigger value="requests">My Requests</TabsTrigger>
                </TabsList>
            
                <TabsContent value="all">
                    <MatchesTable matches={filteredMatches} loading={loading} />
                </TabsContent>
                 <TabsContent value="created">
                    <MatchesTable matches={filteredMatches} loading={loading} />
                </TabsContent>
                 <TabsContent value="joined">
                    <MatchesTable matches={filteredMatches} loading={loading} />
                </TabsContent>
                 <TabsContent value="requests">
                    <RequestsTable requests={joinRequests} loading={loading} onCancel={handleCancelRequest} />
                </TabsContent>
            </Tabs>
        </div>
    );
}


function MatchesTable({ matches, loading }: { matches: MatchWithId[], loading: boolean }) {
    return (
        <Card className="mt-4">
            <CardHeader>
                <CardTitle>Match History</CardTitle>
                <CardDescription>A record of all your games, both past and upcoming.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader><TableRow><TableHead>Sport</TableHead><TableHead>Location</TableHead><TableHead>Type</TableHead><TableHead>Date</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                    <TableBody>
                        {loading ? (<TableRow><TableCell colSpan={6} className="h-48 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin" /><p className="mt-2 text-muted-foreground">Loading matches...</p></TableCell></TableRow>) 
                        : matches.length === 0 ? (<TableRow><TableCell colSpan={6} className="h-48 text-center"><h3 className="text-lg font-semibold">No matches found in this category.</h3><Button asChild className="mt-4"><Link href="/create-match"><PlusCircle className="mr-2 h-4 w-4" />Create a Match</Link></Button></TableCell></TableRow>) 
                        : (matches.map(match => (<TableRow key={match.id}><TableCell className="font-medium">{match.sport}</TableCell><TableCell>{match.venue}, {match.city}</TableCell><TableCell><Badge variant={match.matchType === 'private' ? 'secondary' : 'outline'}>{match.matchType}</Badge></TableCell><TableCell>{match.date ? format(new Date(match.date), 'PP') : 'N/A'}</TableCell><TableCell><Badge variant={match.status === 'cancelled' ? 'destructive' : 'completed' ? 'secondary' : match.status === 'full' ? 'destructive' : 'default'}>{match.status || 'upcoming'}</Badge></TableCell><TableCell className="text-right"><Button variant="ghost" size="sm" asChild><Link href={`/match/${match.id}`}>View</Link></Button></TableCell></TableRow>)))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}

function RequestsTable({ requests, loading, onCancel }: { requests: JoinRequest[], loading: boolean, onCancel: (matchId: string, requestId: string) => void }) {
     return (
        <Card className="mt-4">
            <CardHeader>
                <CardTitle>My Join Requests</CardTitle>
                <CardDescription>Status of matches you've requested to join.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader><TableRow><TableHead>Match ID</TableHead><TableHead>Requested At</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                    <TableBody>
                        {loading ? (<TableRow><TableCell colSpan={4} className="h-48 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin" /><p className="mt-2 text-muted-foreground">Loading requests...</p></TableCell></TableRow>) 
                        : requests.length === 0 ? (<TableRow><TableCell colSpan={4} className="h-48 text-center"><h3 className="text-lg font-semibold">You haven't requested to join any matches yet.</h3><Button asChild className="mt-4"><Link href="/join-match">Find a Match</Link></Button></TableCell></TableRow>) 
                        : (requests.map(req => (<TableRow key={req.id}><TableCell className="font-mono text-xs">{req.matchId.substring(0, 10)}...</TableCell><TableCell>{req.requestedAt ? format(req.requestedAt.toDate(), 'PPpp') : 'N/A'}</TableCell><TableCell><Badge variant={req.status === 'declined' ? 'destructive' : req.status === 'accepted' ? 'default' : 'secondary'}>{req.status}</Badge></TableCell><TableCell className="text-right">{req.status === 'pending' && (<Button variant="destructive" size="sm" onClick={() => onCancel(req.matchId, req.id)}>Cancel</Button>)}{req.status !== 'pending' && (<Button variant="ghost" size="sm" asChild><Link href={`/match/${req.matchId}`}>View</Link></Button>)}</TableCell></TableRow>)))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}

