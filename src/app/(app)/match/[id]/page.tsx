import { matches } from "@/lib/placeholder-data";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, MapPin, Users, BarChart2, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function MatchDetailsPage({ params }: { params: { id: string } }) {
  const match = matches.find(m => m.id === params.id);

  if (!match) {
    notFound();
  }

  const isFull = match.participants.length >= match.maxParticipants;

  return (
    <div className="space-y-6">
       <div>
        <Button variant="outline" asChild>
          <Link href="/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Matches
          </Link>
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-3xl">{match.sport} Match</CardTitle>
          <CardDescription className="text-lg">{match.venue}</CardDescription>
        </CardHeader>
        <CardContent className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-primary" />
              <div>
                <p className="font-semibold">Date</p>
                <p className="text-muted-foreground">{new Date(match.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-primary" />
              <div>
                <p className="font-semibold">Time</p>
                <p className="text-muted-foreground">{match.time}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="h-5 w-5 text-primary" />
              <div>
                <p className="font-semibold">Location</p>
                <p className="text-muted-foreground">{match.city}</p>
              </div>
            </div>
             <div className="flex items-center gap-3">
              <BarChart2 className="h-5 w-5 text-primary" />
              <div>
                <p className="font-semibold">Skill Level</p>
                <p className="text-muted-foreground">
                    <Badge variant="secondary">{match.skillLevel}</Badge>
                </p>
              </div>
            </div>
          </div>

          <div className="md:col-span-1 space-y-4">
            <Card className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-headline font-semibold">Players</h3>
                <Badge variant={isFull ? "destructive" : "default"}>
                  <Users className="h-4 w-4 mr-2"/>
                  {match.participants.length} / {match.maxParticipants}
                </Badge>
              </div>
              <div className="flex flex-wrap gap-2">
                {match.participants.map(user => (
                  <Avatar key={user.id}>
                    <AvatarImage src={user.avatarUrl} alt={user.name}/>
                    <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                ))}
              </div>
              <Button disabled={isFull} className="w-full mt-4 bg-accent hover:bg-accent/90">
                {isFull ? "Match Full" : "Join Match"}
              </Button>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
