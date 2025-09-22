
'use client';

import { useEffect, useState } from 'react';
import { notFound, useRouter, useParams } from 'next/navigation';
import { doc, onSnapshot, updateDoc, deleteDoc, collection, addDoc, serverTimestamp, query, where, documentId } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/context/auth-provider';
import type { Match, Participant, JoinRequest, ChatMessage } from '@/lib/types';
import { leaveMatch, requestToJoinMatch, acceptJoinRequest, declineJoinRequest, cancelJoinRequest } from '@/app/actions/match-actions';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2, User, Clock, MapPin, Calendar, Users, ShieldCheck, Trash2, Ban, Send, LogIn, LogOut, CheckCircle, Hourglass, UserPlus, UserX, XCircle } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';

type MatchWithDetails = Match & { 
  participantsList: Participant[],
  joinRequests: JoinRequest[]
};

export default function MatchDetailsPage() {
  const { user, userProfile, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const [match, setMatch] = useState<MatchWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingChat, setLoadingChat] = useState(true);
  const [newMessage, setNewMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const matchId = params.id as string;

  useEffect(() => {
    if (!matchId) {
      setLoading(false);
      return;
    }

    const matchDocRef = doc(db, 'matches', matchId);
    
    const unsubscribeMatch = onSnapshot(matchDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const matchData = { id: docSnap.id, ...docSnap.data() } as Match;
        
        // Listener for participants
        const participantsColRef = collection(db, 'matches', matchId, 'participants');
        const unsubParticipants = onSnapshot(participantsColRef, (participantsSnap) => {
          const participantsData = participantsSnap.docs.map(pDoc => ({ userId: pDoc.id, ...pDoc.data() })) as Participant[];
          
          // Listener for join requests
          const requestsColRef = collection(db, 'matches', matchId, 'joinRequests');
          const unsubRequests = onSnapshot(requestsColRef, (requestsSnap) => {
            const requestsData = requestsSnap.docs.map(rDoc => ({ id: rDoc.id, ...rDoc.data() })) as JoinRequest[];

            setMatch({ ...matchData, participantsList: participantsData, joinRequests: requestsData });
            setLoading(false);
          });
          
          return () => unsubRequests();
        });

        // Listener for chat
        const chatRef = collection(db, `matches/${matchId}/chatMessages`);
        const q = query(chatRef);
        const unsubChat = onSnapshot(q, (snapshot) => {
            const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as ChatMessage).sort((a, b) => a.timestamp?.toDate() - b.timestamp?.toDate());
            setMessages(msgs);
            setLoadingChat(false);
        });

        return () => {
          unsubParticipants();
          unsubChat();
        };

      } else {
        setMatch(null);
        setLoading(false);
      }
    }, (error) => {
      console.error("Error fetching match details:", error);
      setLoading(false);
    });

    return () => unsubscribeMatch();
  }, [matchId]);
  
  const handleAction = async (action: () => Promise<any>, successTitle: string, successDescription: string, errorTitle: string) => {
    setIsSubmitting(true);
    try {
      await action();
      toast({ title: successTitle, description: successDescription });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred.";
      toast({ variant: 'destructive', title: errorTitle, description: errorMessage });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleRequestJoin = () => handleAction(
    () => requestToJoinMatch(matchId, user!.uid, userProfile?.displayName || user?.email || 'A Player'),
    'Request Sent', 'The match creator has been notified.', 'Failed to Send Request'
  );
  
  const handleCancelRequest = (requestId: string) => handleAction(
      () => cancelJoinRequest(matchId, requestId),
      'Request Cancelled', 'Your request to join has been withdrawn.', 'Failed to Cancel'
  );

  const handleLeave = () => handleAction(
    () => leaveMatch(matchId, user!.uid),
    'You Left the Match', `We've removed you from the ${match!.sport} match.`, 'Failed to Leave Match'
  );

  const handleAcceptRequest = (request: JoinRequest) => handleAction(
    () => acceptJoinRequest(matchId, request),
    'Player Accepted', `${request.displayName} has been added to the match.`, 'Failed to Accept'
  );

  const handleDeclineRequest = (requestId: string) => handleAction(
    () => declineJoinRequest(matchId, requestId),
    'Request Declined', 'The player has been notified.', 'Failed to Decline'
  );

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
    const participant = match.participantsList.find(p => p.userId === user.uid);
    if (!participant) {
        toast({ variant: 'destructive', title: 'Not a Participant', description: 'You cannot send messages in a match you have not joined.' });
        return;
    }

    const chatRef = collection(db, `matches/${matchId}/chatMessages`);
    try {
        await addDoc(chatRef, { 
            senderId: user.uid, 
            senderName: userProfile?.displayName || user.email || 'A Player', 
            message: newMessage, 
            timestamp: serverTimestamp() 
        });
        setNewMessage('');
    } catch (error) {
        console.error("Error sending message:", error);
        toast({ variant: 'destructive', title: 'Send Error', description: 'Could not send your message.' });
    }
  };

  const handleRemovePlayer = async (participantId: string) => {
    if (!match || !user || user.uid !== match.creatorId) return;
    // This action now requires more complex logic (e.g., refunds) so we just show a toast for now
     toast({ title: "Action Needed", description: "To remove a confirmed player, please contact support. This action is irreversible and may have payment implications." });
  };

  const handleMarkAttended = (participantId: string) => {
    toast({ title: 'Attendance Marked', description: `Marked player as attended. (Feature in development)` });
  };

  if (loading || authLoading) {
    return <div className="flex justify-center items-center h-full"><Loader2 className="h-10 w-10 animate-spin" /></div>;
  }
  if (!match) return notFound();
  
  const isCreator = user?.uid === match.creatorId;
  const isParticipant = user ? match.participants.includes(user.uid) : false;
  const isFull = match.participants.length >= match.maxParticipants;
  const existingRequest = user ? match.joinRequests.find(r => r.requestedBy === user.uid) : undefined;
  
  const canRequestJoin = !isParticipant && !isCreator && !isFull && !existingRequest && match.status === 'upcoming';
  const canLeave = isParticipant && !isCreator && match.status === 'upcoming';

  const matchDate = match.date ? format(new Date(match.date), 'PPPP') : 'Date not set';
  const pendingRequests = match.joinRequests.filter(r => r.status === 'pending');

  return (
    <div className="space-y-6">
       <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={() => router.back()}><ArrowLeft className="h-4 w-4" /></Button>
            <div>
                <h1 className="text-2xl sm:text-3xl font-bold font-headline">{match.sport} Match</h1>
                <p className="text-muted-foreground text-sm">Details for match #{match.id.substring(0, 6)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 self-end sm:self-center">
             {canRequestJoin && (
              <Button onClick={handleRequestJoin} disabled={isSubmitting}>
                <UserPlus className="mr-2 h-4 w-4" />
                Request to Join
              </Button>
            )}
            {existingRequest && (
              <Card className="p-2 text-sm flex items-center gap-2 bg-secondary">
                {existingRequest.status === 'pending' && <Hourglass className="h-4 w-4 text-amber-500" />}
                {existingRequest.status === 'accepted' && <CheckCircle className="h-4 w-4 text-green-500" />}
                {existingRequest.status === 'declined' && <XCircle className="h-4 w-4 text-destructive" />}
                <span>Request Status: <span className="font-semibold">{existingRequest.status}</span></span>
                {existingRequest.status === 'pending' && (
                    <Button variant="ghost" size="sm" className="text-xs" onClick={() => handleCancelRequest(existingRequest.id)} disabled={isSubmitting}>Cancel</Button>
                )}
              </Card>
            )}
            {canLeave && (
                <AlertDialog>
                    <AlertDialogTrigger asChild><Button variant="destructive" disabled={isSubmitting}>{isSubmitting ? <Loader2 className="animate-spin" /> : <><LogOut className="mr-2 h-4 w-4" />Leave Match</>}</Button></AlertDialogTrigger>
                    <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Are you sure?</AlertDialogTitle><AlertDialogDescription>If you leave, your spot will be open for others. Fees paid may be non-refundable.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Go Back</AlertDialogCancel><AlertDialogAction onClick={handleLeave}>Yes, Leave Match</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
                </AlertDialog>
            )}
            {isCreator && match.status === 'upcoming' && (
              <AlertDialog>
                <AlertDialogTrigger asChild><Button variant="destructive"><Ban className="mr-2 h-4 w-4"/> Cancel Match</Button></AlertDialogTrigger>
                <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Are you sure?</AlertDialogTitle><AlertDialogDescription>This will permanently cancel the match and notify all participants.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Go Back</AlertDialogCancel><AlertDialogAction onClick={handleCancelMatch}>Yes, Cancel Match</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
              </AlertDialog>
            )}
          </div>
       </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader><CardTitle className="flex items-center justify-between"><span>Match Info</span><Badge variant={match.status === 'cancelled' ? 'destructive' : 'default'}>{match.status}</Badge></CardTitle></CardHeader>
            <CardContent className="grid sm:grid-cols-2 gap-6 text-sm">
                <div className="flex items-start gap-3"><MapPin className="h-5 w-5 text-primary mt-1" /><div><p className="font-semibold">{match.venue}</p><p className="text-muted-foreground">{match.city}</p></div></div>
                <div className="flex items-start gap-3"><Calendar className="h-5 w-5 text-primary mt-1" /><div><p className="font-semibold">{matchDate}</p></div></div>
                <div className="flex items-start gap-3"><Clock className="h-5 w-5 text-primary mt-1" /><div><p className="font-semibold">{match.time} ({match.duration} mins)</p></div></div>
                <div className="flex items-start gap-3"><Users className="h-5 w-5 text-primary mt-1" /><div><p className="font-semibold">{match.participants.length} / {match.maxParticipants} Players</p><p className="text-muted-foreground">{match.matchType}</p></div></div>
                <div className="flex items-start gap-3"><ShieldCheck className="h-5 w-5 text-primary mt-1" /><div><p className="font-semibold">PMS Status</p><p className="text-muted-foreground">{match.pmsEnabled ? 'Enabled' : 'Disabled'}</p></div></div>
                <div className="flex items-start gap-3"><User className="h-5 w-5 text-primary mt-1" /><div><p className="font-semibold">Skill Level</p><p className="text-muted-foreground">{match.skillLevel}</p></div></div>
            </CardContent>
          </Card>
          
           {isCreator && pendingRequests.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>Join Requests ({pendingRequests.length})</CardTitle>
                        <CardDescription>Review players who want to join your match.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {pendingRequests.map(req => (
                             <div key={req.id} className="flex items-center justify-between p-2 rounded-md bg-secondary">
                                <div className="flex items-center gap-3">
                                    <Avatar className="h-9 w-9"><AvatarFallback>{req.displayName.charAt(0)}</AvatarFallback></Avatar>
                                    <span className="text-sm font-medium">{req.displayName}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => handleDeclineRequest(req.id)} disabled={isSubmitting}><UserX className="h-4 w-4"/></Button>
                                    <Button size="sm" onClick={() => handleAcceptRequest(req)} disabled={isSubmitting}><UserPlus className="h-4 w-4 mr-1"/> Accept</Button>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
           )}

           <Card>
                <CardHeader><CardTitle>Match Chat</CardTitle><CardDescription>Coordinate with other players.</CardDescription></CardHeader>
                <CardContent>
                     <div className="border rounded-lg p-4 h-64 overflow-y-auto flex flex-col space-y-2 bg-secondary/30 mb-4">
                        {loadingChat ? <Skeleton className="h-full w-full"/> : messages.length === 0 ? (<div className="text-center text-muted-foreground m-auto">No messages yet.</div>) : (messages.map((msg) => (<div key={msg.id} className={`flex ${msg.senderId === user?.uid ? 'justify-end' : 'justify-start'}`}><div className={`p-2 rounded-lg max-w-[80%] ${msg.senderId === user?.uid ? 'bg-primary text-primary-foreground' : 'bg-background'}`}><p className="font-bold text-xs">{msg.senderId === user?.uid ? 'You' : msg.senderName}</p><p className="text-sm">{msg.message}</p></div></div>)))}
                    </div>
                    <form onSubmit={handleSendMessage} className="flex"><Input value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="Type a message..." disabled={!isParticipant} /><Button type="submit" size="icon" className="ml-2" disabled={!isParticipant}><Send/></Button></form>
                </CardContent>
            </Card>
        </div>
        <div className="md:col-span-1">
            <Card>
                <CardHeader><CardTitle>Participants ({match.participantsList.length})</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                    {match.participantsList.map(p => (<div key={p.userId} className="flex items-center justify-between"><div className="flex items-center gap-3"><Avatar className="h-9 w-9"><AvatarFallback>{p.displayName ? p.displayName.charAt(0).toUpperCase() : 'U'}</AvatarFallback></Avatar><span className="text-sm font-medium">{p.displayName || 'A player'}</span></div><div className='flex items-center gap-1'>{isCreator && user?.uid !== p.userId && match.status === 'upcoming' && (<Button variant="outline" size="sm" onClick={() => handleMarkAttended(p.userId)}><CheckCircle className="h-4 w-4 mr-1" />Attended</Button>)}{isCreator && user?.uid !== p.userId && match.status === 'upcoming' && (<AlertDialog><AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8 text-destructive/70 hover:text-destructive"><Trash2 className="h-4 w-4"/></Button></AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Remove Player?</AlertDialogTitle><AlertDialogDescription>This will remove the player and open their slot. This action may have payment implications.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => handleRemovePlayer(p.userId)}>Yes, Remove</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>)}</div></div>))}
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}

    