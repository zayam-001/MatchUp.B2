
'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { PlusCircle, Users, Loader2, Database, Wand2, ArrowRight, Bell, MessageSquare, UserPlus, CheckCircle, XCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { runSmartMatchRecommendations } from '@/app/actions/ai-actions';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/context/auth-provider';
import { collection, query, where, onSnapshot, collectionGroup, Timestamp, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Match, JoinRequest, ChatMessage } from '@/lib/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { formatDistanceToNow } from 'date-fns';

type RecommendedMatch = {
  sport: string;
  city: string;
  skillLevel: string;
  reason: string;
  suggestedVenues: string[];
}

type NotificationJoinRequest = JoinRequest & { matchSport?: string };
type NotificationChatMessage = ChatMessage & { matchId: string, matchSport?: string };
type NotificationJoinRequestUpdate = JoinRequest & { matchSport?: string };

export default function DashboardPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();

  const [recommendations, setRecommendations] = useState<RecommendedMatch[]>([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const [joinRequests, setJoinRequests] = useState<NotificationJoinRequest[]>([]);
  const [chatMessages, setChatMessages] = useState<NotificationChatMessage[]>([]);
  const [requestUpdates, setRequestUpdates] = useState<NotificationJoinRequestUpdate[]>([]);
  const [userMatches, setUserMatches] = useState<Map<string, Match>>(new Map());


  useEffect(() => {
    if (!user) return;

    // Listener for all matches the user is involved in (creator or participant)
    const matchesQuery = query(
        collection(db, 'matches'), 
        where('participants', 'array-contains', user.uid)
    );

    const unsubscribeMatches = onSnapshot(matchesQuery, (snapshot) => {
      const newMatches = new Map<string, Match>();
      snapshot.docs.forEach(doc => {
        newMatches.set(doc.id, { id: doc.id, ...doc.data() } as Match);
      });
      setUserMatches(newMatches);
    });
    
    // Listener for the user's own join requests to see updates
    const userRequestsQuery = query(collection(db, 'joinRequests'), where('requestedBy', '==', user.uid));
    const unsubscribeUserRequests = onSnapshot(userRequestsQuery, async (snapshot) => {
        const updates: NotificationJoinRequestUpdate[] = [];
        const matchIds = new Set<string>();
        snapshot.docs.forEach(doc => {
            const data = doc.data() as JoinRequest;
            if (data.status === 'accepted' || data.status === 'declined') {
                updates.push({ ...data, id: doc.id });
                matchIds.add(data.matchId);
            }
        });

        // Fetch match details for sport name
        if (matchIds.size > 0) {
            const matchesInfoQuery = query(collection(db, 'matches'), where('__name__', 'in', Array.from(matchIds)));
            onSnapshot(matchesInfoQuery, (matchesSnapshot) => {
                const sportsMap = new Map<string, string>();
                matchesSnapshot.forEach(doc => {
                    sportsMap.set(doc.id, (doc.data() as Match).sport || 'a match');
                });
                const finalUpdates = updates.map(upd => ({
                    ...upd,
                    matchSport: sportsMap.get(upd.matchId)
                }));
                 setRequestUpdates(finalUpdates);
            });
        } else {
            setRequestUpdates([]);
        }
    });

    return () => {
        unsubscribeMatches();
        unsubscribeUserRequests();
    };
  }, [user]);
  
  
  useEffect(() => {
    if (!user || userMatches.size === 0) {
      setJoinRequests([]);
      setChatMessages([]);
      return;
    };

    const createdMatchIds = Array.from(userMatches.entries())
      .filter(([_, match]) => match.creatorId === user.uid)
      .map(([id, _]) => id);

    const joinedMatchIds = Array.from(userMatches.keys());

    const unsubscribers: (() => void)[] = [];

    // Set up listeners for join requests on each created match
    if (createdMatchIds.length > 0) {
        createdMatchIds.forEach(matchId => {
            const requestsQuery = query(collection(db, `matches/${matchId}/joinRequests`));
            const unsub = onSnapshot(requestsQuery, (snapshot) => {
                const requests = snapshot.docs.map(doc => {
                    const data = doc.data() as JoinRequest;
                    return {
                        ...data,
                        id: doc.id,
                        matchSport: userMatches.get(data.matchId)?.sport || 'a match'
                    }
                }).filter(req => req.status === 'pending');
                
                setJoinRequests(prev => {
                    const otherMatchRequests = prev.filter(r => r.matchId !== matchId);
                    return [...otherMatchRequests, ...requests];
                });
            });
            unsubscribers.push(unsub);
        });
    } else {
        setJoinRequests([]);
    }

    // Set up listeners for chat messages on each joined match
    if (joinedMatchIds.length > 0) {
        const allMessages: Map<string, NotificationChatMessage> = new Map();
        
        joinedMatchIds.forEach(matchId => {
            const messagesQuery = query(collection(db, `matches/${matchId}/chatMessages`));
            const unsub = onSnapshot(messagesQuery, (snapshot) => {
                 snapshot.docs.forEach(doc => {
                    const data = doc.data() as ChatMessage;
                     if (data.senderId !== user.uid) { // Filter out user's own messages
                        allMessages.set(doc.id, {
                             ...data,
                             id: doc.id,
                             matchId: matchId,
                             matchSport: userMatches.get(matchId)?.sport || 'a match'
                        });
                    }
                 });

                 const sortedMessages = Array.from(allMessages.values())
                    .sort((a, b) => (b.timestamp as Timestamp).toMillis() - (a.timestamp as Timestamp).toMillis())
                    .slice(0, 10);
                 setChatMessages(sortedMessages);
            });
            unsubscribers.push(unsub);
        });
    } else {
        setChatMessages([]);
    }

    return () => {
      unsubscribers.forEach(unsub => unsub());
    };

  }, [user, userMatches]);


  const handleGetRecommendations = async () => {
    setLoadingRecommendations(true);
    setRecommendations([]);
    try {
      const result = await runSmartMatchRecommendations();
      setRecommendations(result.recommendedMatches || []);
      setIsDialogOpen(true);
    } catch (error) {
      console.error("Failed to get recommendations:", error);
      toast({
        variant: "destructive",
        title: "Oh no! Something went wrong.",
        description: "Could not get AI recommendations. Please try again.",
      });
    } finally {
      setLoadingRecommendations(false);
    }
  };

  const handleExploreVenues = (sport: string, city: string) => {
    const params = new URLSearchParams();
    params.append('sport', sport);
    params.append('city', city);
    params.append('date', new Date().toISOString());
    params.append('time', '18:00');
    params.append('duration', '90');
    params.append('matchType', 'public');
    params.append('pmsEnabled', 'false');

    setIsDialogOpen(false);
    router.push(`/create-match/select-venue?${params.toString()}`);
  }
  
  const totalNotifications = joinRequests.length + chatMessages.length + requestUpdates.length;

  return (
    <div className="space-y-8">
       <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-headline">Dashboard</h1>
          <p className="text-muted-foreground">Your hub for all things sports.</p>
        </div>
        <div className="flex items-center gap-2 sm:gap-4">
            <Button asChild size="lg" className="flex-1 sm:flex-initial">
                <Link href="/create-match">
                    <PlusCircle className="mr-2 h-5 w-5" />
                    Create Match
                </Link>
            </Button>
            <Button asChild size="lg" className="bg-accent hover:bg-accent/90 flex-1 sm:flex-initial">
                <Link href="/join-match">
                    <Users className="mr-2 h-5 w-5" />
                    Join Match
                </Link>
            </Button>
        </div>
      </div>
      
       {/* Notifications Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="h-6 w-6 text-primary" />
              <CardTitle className="font-headline">Notifications</CardTitle>
            </div>
            {totalNotifications > 0 && <Badge>{totalNotifications} New</Badge>}
          </div>
        </CardHeader>
        <CardContent>
          {totalNotifications > 0 ? (
            <Tabs defaultValue="requests" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="requests">Join Requests ({joinRequests.length})</TabsTrigger>
                <TabsTrigger value="messages">New Messages ({chatMessages.length})</TabsTrigger>
                <TabsTrigger value="updates">My Request Updates ({requestUpdates.length})</TabsTrigger>
              </TabsList>
              <TabsContent value="requests" className="mt-4 space-y-3 max-h-60 overflow-y-auto">
                {joinRequests.length > 0 ? joinRequests.map(req => (
                  <Link href={`/match/${req.matchId}`} key={req.id} className="block hover:bg-secondary p-3 rounded-lg transition-colors">
                    <div className="flex items-start gap-3">
                       <Link href={`/profile/${req.requestedBy}`} className="flex items-center gap-3 group" onClick={(e) => e.stopPropagation()}>
                           <Avatar className="h-9 w-9 border group-hover:ring-2 group-hover:ring-primary ring-offset-2 transition-all"><AvatarFallback><UserPlus /></AvatarFallback></Avatar>
                           <p className="text-sm font-medium">
                                <span className="font-bold group-hover:underline">{req.displayName}</span>
                           </p>
                       </Link>
                       <div className="flex-1">
                           <p className="text-sm">
                                wants to join your{' '}
                                <span className="font-bold">{req.matchSport}</span> match.
                           </p>
                           <p className="text-xs text-muted-foreground">
                                {req.requestedAt ? formatDistanceToNow((req.requestedAt as Timestamp).toDate(), { addSuffix: true }) : ''}
                           </p>
                       </div>
                    </div>
                  </Link>
                )) : <p className="text-center text-sm text-muted-foreground py-4">No new join requests.</p>}
              </TabsContent>
              <TabsContent value="messages" className="mt-4 space-y-3 max-h-60 overflow-y-auto">
                 {chatMessages.length > 0 ? chatMessages.map(msg => (
                  <Link href={`/match/${msg.matchId}`} key={msg.id} className="block hover:bg-secondary p-3 rounded-lg transition-colors">
                    <div className="flex items-center gap-3">
                       <Avatar className="h-9 w-9 border"><AvatarFallback>{msg.senderName.charAt(0)}</AvatarFallback></Avatar>
                       <div>
                           <p className="text-sm font-medium">
                              <span className="font-bold">{msg.senderName}</span> sent a message in <span className="font-bold">{msg.matchSport}</span>.
                           </p>
                           <p className="text-xs text-muted-foreground truncate max-w-xs sm:max-w-md">"{msg.message}"</p>
                       </div>
                    </div>
                  </Link>
                )) : <p className="text-center text-sm text-muted-foreground py-4">No new messages.</p>}
              </TabsContent>
               <TabsContent value="updates" className="mt-4 space-y-3 max-h-60 overflow-y-auto">
                {requestUpdates.length > 0 ? requestUpdates.map(upd => (
                  <Link href={`/match/${upd.matchId}`} key={upd.id} className="block hover:bg-secondary p-3 rounded-lg transition-colors">
                    <div className="flex items-center gap-3">
                        {upd.status === 'accepted' ? <CheckCircle className="h-5 w-5 text-green-500" /> : <XCircle className="h-5 w-5 text-destructive" />}
                       <div>
                           <p className="text-sm">
                                Your request to join the <span className="font-bold">{upd.matchSport}</span> match was{' '}
                                <span className={`font-bold ${upd.status === 'accepted' ? 'text-green-600' : 'text-destructive'}`}>{upd.status}</span>.
                           </p>
                       </div>
                    </div>
                  </Link>
                )) : <p className="text-center text-sm text-muted-foreground py-4">No updates on your requests.</p>}
              </TabsContent>
            </Tabs>
          ) : (
            <div className="text-center py-8">
              <Bell className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <p className="mt-4 text-muted-foreground">You're all caught up!</p>
              <p className="text-sm text-muted-foreground/80">New join requests and messages will appear here.</p>
            </div>
          )}
        </CardContent>
      </Card>


      <Card className="bg-card">
        <CardHeader>
          <div className="flex items-center gap-4">
              <div className="bg-accent/20 p-3 rounded-full">
                  <Wand2 className="h-6 w-6 text-accent" />
              </div>
              <div>
                  <CardTitle className="font-headline">Smart Recommendations</CardTitle>
                  <CardDescription>Let our AI find the perfect matches for you.</CardDescription>
              </div>
          </div>
        </CardHeader>
        <CardContent>
          <Button onClick={handleGetRecommendations} disabled={loadingRecommendations} className="bg-accent hover:bg-accent/90">
          {loadingRecommendations ? (
              <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Analyzing...
              </>
          ) : (
              "Get AI Recommendations"
          )}
          </Button>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-4xl">
              <DialogHeader>
                  <DialogTitle className="font-headline text-2xl">Here are your top picks!</DialogTitle>
                  <DialogDescription>Based on your activity, we think you'll enjoy these matches.</DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 py-4 max-h-[60vh] overflow-y-auto">
                  {recommendations.map((rec, index) => (
                      <Card key={index} className="p-4 bg-background flex flex-col">
                          <div className="flex-grow">
                            <h4 className="font-bold">{rec.sport} in {rec.city}</h4>
                            <Badge variant="secondary" className="mt-2">{rec.skillLevel}</Badge>
                            <p className="text-sm text-muted-foreground mt-3">{rec.reason}</p>
                            <div className="mt-4">
                              <p className="text-xs font-semibold text-muted-foreground uppercase">Top Venues</p>
                              <ul className="list-disc list-inside text-sm mt-1">
                                {rec.suggestedVenues.map((venue, vIndex) => (
                                  <li key={vIndex}>{venue}</li>
                                ))}
                              </ul>
                            </div>
                          </div>
                          <Button 
                            className="w-full mt-4 bg-primary/90 hover:bg-primary"
                            onClick={() => handleExploreVenues(rec.sport, rec.city)}
                          >
                            Explore Venues <ArrowRight className="ml-2 h-4 w-4" />
                          </Button>
                      </Card>
                  ))}
              </div>
              <DialogFooter>
                  <DialogClose asChild>
                      <Button type="button" variant="secondary">Close</Button>
                  </DialogClose>
              </DialogFooter>
          </DialogContent>
      </Dialog>
    </div>
  );
}
