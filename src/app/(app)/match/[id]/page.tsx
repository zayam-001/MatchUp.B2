
'use client';

import { useEffect, useState, useMemo } from 'react';
import { notFound, useRouter, useParams } from 'next/navigation';
import { doc, onSnapshot, updateDoc, deleteDoc, collection, addDoc, serverTimestamp, query, getDoc, FirestoreError } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/context/auth-provider';
import type { Match, Participant, UserProfile, ChatMessage } from '@/lib/types';
import { leaveMatch } from '@/app/actions/match-actions';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2, User as UserIcon, Clock, MapPin, Calendar, Users, ShieldCheck, Trash2, Ban, Send, LogIn, LogOut, QrCode, CheckCircle } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import QRCode from 'qrcode.react';

type ParticipantWithProfile = Participant & { user?: UserProfile };
type MatchWithParticipants = Match & { participantsWithData: ParticipantWithProfile[] };

export default function MatchDetailsPage() {
  const { user, loading: authLoading, userProfile } = useAuth();
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const [match, setMatch] = useState<MatchWithParticipants | null>(null);
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingChat, setLoadingChat] = useState(true);
  const [newMessage, setNewMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState('');

  const matchId = params.id as string;

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setQrCodeUrl(window.location.href);
    }

    if (!matchId) {
      setLoading(false);
      return;
    }

    const matchDocRef = doc(db, 'matches', matchId);

    const unsubscribeMatch = onSnapshot(matchDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const matchData = { id: docSnap.id, ...docSnap.data() } as Match;
        
        // Fetch participants and their profiles
        const participantsColRef = collection(db, 'matches', matchId, 'participants');
        const unsubParticipants = onSnapshot(participantsColRef, async (participantsSnap) => {
          const participantsData = participantsSnap.docs.map(pDoc => ({ id: pDoc.id, ...pDoc.data() })) as Participant[];

          const participantsWithData: ParticipantWithProfile[] = await Promise.all(
            participantsData.map(async (p) => {
              try {
                const userDoc = await getDoc(doc(db, 'users', p.userId));
                const userProfileData = userDoc.exists() ? { id: userDoc.id, ...userDoc.data() } as UserProfile : undefined;
                return { ...p, user: userProfileData };
              } catch (error) {
                if (error instanceof FirestoreError && error.code === 'unavailable') {
                  console.warn(`[Offline] Could not fetch user profile for participant ${p.userId}.`);
                } else {
                  console.error(`Error fetching profile for participant ${p.userId}:`, error);
                }
                return { ...p, user: undefined };
              }
            })
          );
          setMatch({ ...matchData, participantsWithData });
          setLoading(false);
        }, (error) => {
          if (error instanceof FirestoreError && error.code === 'unavailable') {
            console.warn("[Offline] Could not fetch participants. Displaying cached/empty data.");
          } else {
            console.error("Error fetching participants:", error);
          }
          // Still set the main match data
          setMatch({ ...matchData, participantsWithData: [] });
          setLoading(false);
        });

        return () => unsubParticipants();

      } else {
        setMatch(null);
        setLoading(false);
      }
    }, (error) => {
      if (error instanceof FirestoreError && error.code === 'unavailable') {
        console.warn("[Offline] Could not fetch match details. Displaying cached/empty data.");
        toast({ variant: "destructive", title: "You are offline", description: "Displaying cached match data."});
      } else {
        console.error("Error fetching match details:", error);
      }
      setLoading(false);
    });
    
    // Subscribe to chat messages
    const chatRef = collection(db, `matches/${matchId}/chatMessages`);
    const q = query(chatRef);
    const unsubChat = onSnapshot(q, (snapshot) => {
        const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a, b) => a.sentAt?.toDate() - b.sentAt?.toDate()) as ChatMessage[];
        setMessages(msgs);
        setLoadingChat(false);
    }, (error) => {
        if (error instanceof FirestoreError && error.code === 'unavailable') {
            console.warn("[Offline] Could not fetch chat messages.");
        } else {
            console.error("Error fetching chat messages:", error);
        }
        setLoadingChat(false);
    });

    return () => {
      unsubscribeMatch();
      unsubChat();
    };
  }, [matchId, toast]);
  
  const handleJoin = () => {
    if (!match || !user) return;
    router.push(`/match/${match.id}/payment`);
  };

  const handleLeave = async () => {
    if (!match || !user) return;
    setIsSubmitting(true);
    try {
      await leaveMatch(match.id, user.uid);
      toast({
        title: 'You Left the Match',
        description: `We've removed you from the ${match.sportName} match.`,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred.";
      toast({
        variant: 'destructive',
        title: 'Failed to Leave Match',
        description: errorMessage,
      });
    } finally {
      setIsSubmitting(false);
    }
  };


  const handleCancelMatch = async () => {
    if (!match || !user || user.uid !== match.creatorId) return;
    const matchDocRef = doc(db, 'matches', match.id);
    try {
      await updateDoc(matchDocRef, { status: 'cancelled' });
      toast({ title: "Match Cancelled", description: "This match has been successfully cancelled." });
    } catch (error) {
      console.error("Error cancelling match:", error);
      toast({ variant: 'destructive', title: "Error", description: "Could not cancel the match." });
    }
  };
  
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user || !match) return;

    const chatRef = collection(db, `matches/${matchId}/chatMessages`);
    await addDoc(chatRef, { 
        userId: user.uid, 
        matchId: matchId,
        message: newMessage, 
        sentAt: serverTimestamp() 
    });
    setNewMessage('');
  };

  const handleRemovePlayer = async (participantId: string) => {
    if (!match || !user || user.uid !== match.creatorId) return;
    // The participant ID from the subcollection is the same as the user's UID
    const participantDocRef = doc(db, 'matches', match.id, 'participants', participantId);
    try {
      await deleteDoc(participantDocRef);
      toast({ title: "Player Removed", description: "The player has been removed from the match." });
    } catch (error) {
      console.error("Error removing player:", error);
      toast({ variant: 'destructive', title: "Error", description: "Could not remove the player." });
    }
  };

  const handleMarkAttended = (participantId: string) => {
    toast({
      title: 'Attendance Marked',
      description: `Marked player as attended. (Feature in development)`,
    });
  };


  if (loading || authLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader2 className="h-10 w-10 animate-spin" />
      </div>
    );
  }

  if (!match) {
    return notFound();
  }
  
  const isCreator = user?.uid === match.creatorId;
  const isParticipant = user ? match.participantsWithData.some(p => p.userId === user.uid) : false;
  const isFull = match.participants.length >= match.maxParticipants;
  const canJoin = !isParticipant && !isFull && match.status === 'upcoming';
  const canLeave = isParticipant && !isCreator && match.status === 'upcoming';

  const matchDateTime = match.dateTime ? format(new Date(match.dateTime), 'PPPPp') : 'Date not set';

  return (
    <div className="space-y-6">
       <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={() => router.back()}>
                <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
                <h1 className="text-2xl sm:text-3xl font-bold font-headline">{match.sportName} Match</h1>
                <p className="text-muted-foreground text-sm">Details for match #{match.id.substring(0, 6)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 self-end sm:self-center">
            {canJoin && (
              <Button onClick={handleJoin} disabled={isSubmitting}>
                <LogIn className="mr-2 h-4 w-4" />
                Join Match
              </Button>
            )}
             {canLeave && (
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="destructive" disabled={isSubmitting}>
                            {isSubmitting ? <Loader2 className="animate-spin" /> : <LogOut className="mr-2 h-4 w-4" />}
                            Leave Match
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure you want to leave?</AlertDialogTitle>
                            <AlertDialogDescription>
                                If you leave, your spot will be open for others to join.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Go Back</AlertDialogCancel>
                            <AlertDialogAction onClick={handleLeave}>Yes, Leave Match</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            )}
            {isCreator && match.status === 'upcoming' && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive">
                    <Ban className="mr-2 h-4 w-4"/> Cancel Match
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently cancel the match
                      and notify all participants.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Go Back</AlertDialogCancel>
                    <AlertDialogAction onClick={handleCancelMatch}>Yes, Cancel Match</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
       </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-3 lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
                <CardTitle className="flex items-center justify-between">
                    <span>Match Info</span>
                    <Badge variant={match.status === 'cancelled' ? 'destructive' : 'default'}>{match.status}</Badge>
                </CardTitle>
            </CardHeader>
            <CardContent className="grid sm:grid-cols-2 gap-6 text-sm">
                <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-primary mt-1" />
                    <div>
                        <p className="font-semibold">{match.venue}</p>
                        <p className="text-muted-foreground">{match.location}</p>
                    </div>
                </div>
                 <div className="flex items-start gap-3">
                    <Calendar className="h-5 w-5 text-primary mt-1" />
                    <div>
                        <p className="font-semibold">{matchDateTime}</p>
                    </div>
                </div>
                <div className="flex items-start gap-3">
                    <Users className="h-5 w-5 text-primary mt-1" />
                    <div>
                        <p className="font-semibold">{match.participants.length} / {match.maxParticipants} Players</p>
                        <p className="text-muted-foreground">{match.isPublic ? 'Public' : 'Private'}</p>
                    </div>
                </div>
                 <div className="flex items-start gap-3">
                    <UserIcon className="h-5 w-5 text-primary mt-1" />
                    <div>
                        <p className="font-semibold">Skill Level</p>
                        <p className="text-muted-foreground">{match.skillLevel}</p>
                    </div>
                </div>
            </CardContent>
          </Card>
           <Card>
                <CardHeader>
                    <CardTitle>Match Chat</CardTitle>
                    <CardDescription>Coordinate with other players.</CardDescription>
                </CardHeader>
                <CardContent>
                     <div className="border rounded-lg p-4 h-64 overflow-y-auto flex flex-col space-y-2 bg-secondary/30 mb-4">
                        {loadingChat ? <Skeleton className="h-full w-full"/> : messages.length === 0 ? (
                            <div className="text-center text-muted-foreground m-auto">No messages yet.</div>
                        ) : (
                            messages.map((msg) => (
                                <div key={msg.id} className={`flex items-start gap-2 ${msg.userId === user?.uid ? 'justify-end' : 'justify-start'}`}>
                                    {msg.userId !== user?.uid && <Avatar className="h-8 w-8"><AvatarFallback>{'P'}</AvatarFallback></Avatar>}
                                    <div className={`p-2 rounded-lg max-w-[80%] ${msg.userId === user?.uid ? 'bg-primary text-primary-foreground' : 'bg-background'}`}>
                                        <p className="text-sm">{msg.message}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                    <form onSubmit={handleSendMessage} className="flex">
                        <Input value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="Type a message..." disabled={!isParticipant} />
                        <Button type="submit" size="icon" className="ml-2" disabled={!isParticipant}><Send/></Button>
                    </form>
                </CardContent>
            </Card>
        </div>
        <div className="md:col-span-3 lg:col-span-1 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Participants ({match.participants.length})</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    {match.participantsWithData.map(p => (
                        <div key={p.userId} className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Avatar className="h-9 w-9">
                                    <AvatarFallback>{p.user?.displayName ? p.user.displayName.charAt(0).toUpperCase() : 'U'}</AvatarFallback>
                                </Avatar>
                                <span className="text-sm font-medium">{p.user?.displayName || 'A player'}</span>
                            </div>
                            <div className='flex items-center gap-1'>
                                {isCreator && user?.uid !== p.userId && match.status === 'upcoming' && (
                                     <Button variant="outline" size="sm" onClick={() => handleMarkAttended(p.userId)}>
                                        <CheckCircle className="h-4 w-4 mr-1" />
                                        Attended
                                    </Button>
                                )}
                                {isCreator && user?.uid !== p.userId && match.status === 'upcoming' && (
                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive/70 hover:text-destructive">
                                                <Trash2 className="h-4 w-4"/>
                                            </Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                            <AlertDialogHeader>
                                            <AlertDialogTitle>Remove Player?</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                Are you sure you want to remove {p.user?.displayName || 'this player'} from the match?
                                            </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                            <AlertDialogAction onClick={() => handleRemovePlayer(p.userId)}>Yes, Remove</AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                )}
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><QrCode/> Attendance QR Code</CardTitle>
                    <CardDescription>Players can scan this code to mark their attendance.</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-center p-4">
                    {qrCodeUrl ? (
                         <div className="p-2 bg-white rounded-md">
                            <QRCode value={qrCodeUrl} size={128} />
                        </div>
                    ) : (
                        <Skeleton className="h-[144px] w-[144px]" />
                    )}
                </CardContent>
             </Card>
        </div>
      </div>
    </div>
  );
}

    