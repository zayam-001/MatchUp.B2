
'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { useAuth } from '@/context/auth-provider';
import type { Match } from '@/lib/types';
import { joinMatch, leaveMatch } from '@/app/actions/match-actions';

import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Calendar, Clock, MapPin, Users, ShieldCheck, Loader2, LogIn, LogOut } from 'lucide-react';

interface MatchCardProps {
  match: Match;
}

export default function MatchCard({ match }: MatchCardProps) {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  if (!user) {
    return null; // or some placeholder if you want to show cards to logged-out users
  }

  const isParticipant = match.participants.includes(user.uid);
  const isCreator = match.creatorId === user.uid;
  const isFull = match.participants.length >= match.maxParticipants;
  const canJoin = !isParticipant && !isFull && match.status === 'upcoming';
  const canLeave = isParticipant && !isCreator && match.status === 'upcoming';

  const handleJoin = async () => {
    setIsSubmitting(true);
    try {
      await joinMatch(match.id, user.uid);
      toast({
        title: 'Successfully Joined!',
        description: `You're in for the ${match.sport} match.`,
      });
      router.refresh(); // Refresh the page to show updated match state
    } catch (error) {
      console.error(error);
      const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred.";
      toast({
        variant: 'destructive',
        title: 'Failed to Join Match',
        description: errorMessage,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLeave = async () => {
    setIsSubmitting(true);
    try {
      await leaveMatch(match.id, user.uid);
      toast({
        title: 'You Left the Match',
        description: `We've removed you from the ${match.sport} match.`,
      });
      router.refresh();
    } catch (error) {
      console.error(error);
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

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div className="flex justify-between items-start gap-2">
            <div>
                 <CardTitle className="font-headline text-xl">{match.sport}</CardTitle>
                 <CardDescription>{match.venue}</CardDescription>
            </div>
            <Badge variant={match.status === 'full' ? 'destructive' : match.status === 'cancelled' ? 'destructive' : 'default'}>{match.status}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 text-sm flex-grow">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Calendar className="h-4 w-4" />
          <span>{format(new Date(match.date), 'eee, d MMM yyyy')}</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <Clock className="h-4 w-4" />
          <span>{match.time} ({match.duration} mins)</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <MapPin className="h-4 w-4" />
          <span>{match.city}</span>
        </div>
        <Separator className="my-4" />
         <div className="flex justify-between items-center font-semibold">
            <span>Skill Level</span>
            <Badge variant="outline">{match.skillLevel}</Badge>
        </div>
         <div className="flex justify-between items-center font-semibold">
            <span>Players</span>
            <Badge variant="secondary">{match.participants.length} / {match.maxParticipants}</Badge>
        </div>
        {match.pmsEnabled && (
             <div className="flex justify-between items-center font-semibold text-primary">
                <span>Protected Match</span>
                <ShieldCheck className="h-5 w-5" />
            </div>
        )}
      </CardContent>
      <CardFooter className="flex flex-col gap-2">
        {canJoin && (
            <Button className="w-full" onClick={handleJoin} disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="animate-spin" /> : <LogIn />}
                Join Match
            </Button>
        )}
        {canLeave && (
            <Button variant="destructive" className="w-full" onClick={handleLeave} disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="animate-spin" /> : <LogOut />}
                Leave Match
            </Button>
        )}
        {isParticipant && (
             <Button variant="outline" className="w-full" asChild>
                <Link href={`/match/${match.id}`}>View Details</Link>
            </Button>
        )}
      </CardFooter>
    </Card>
  );
}
