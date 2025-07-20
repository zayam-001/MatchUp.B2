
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
import { Calendar, Clock, MapPin, Users, ShieldCheck, Loader2, LogIn, LogOut, ArrowRight } from 'lucide-react';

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
  const isFull = match.participants.length >= match.maxParticipants;
  
  // A user can't join a match that is not 'upcoming'.
  const canJoin = !isParticipant && !isFull && match.status === 'upcoming';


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
          <Button className="w-full" asChild>
              <Link href={`/match/${match.id}`}>
                  {canJoin ? 'View & Join Match' : 'View Match Details'}
                  <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
          </Button>
      </CardFooter>
    </Card>
  );
}
