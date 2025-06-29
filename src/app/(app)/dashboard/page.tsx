'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { matches } from '@/lib/placeholder-data';
import { MapPin, Users, Trophy, Calendar, Clock, BarChart2, Dribbble, Goal, PlusCircle, ShieldCheck } from 'lucide-react';
import type { Match } from '@/lib/types';
import SmartRecommendations from '@/components/smart-recommendations';
import { CITIES } from '@/lib/location-data';

function getSportIcon(sport: string) {
  switch (sport.toLowerCase()) {
    case 'tennis':
      return <Trophy className="h-5 w-5 text-primary" />;
    case 'soccer':
      return <Goal className="h-5 w-5 text-primary" />;
    case 'basketball':
       return <Dribbble className="h-5 w-5 text-primary" />;
    case 'pickleball':
      return <Trophy className="h-5 w-5 text-primary" />;
    case 'padel':
      return <Trophy className="h-5 w-5 text-primary" />;
    default:
      return <Trophy className="h-5 w-5 text-primary" />;
  }
}

function MatchCard({ match }: { match: Match }) {
  return (
    <Card className="flex flex-col h-full hover:shadow-lg transition-shadow duration-300">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="font-headline text-xl">{match.sport}</CardTitle>
            <CardDescription className="flex items-center gap-2 pt-1">
              <MapPin className="h-4 w-4" /> {match.city}
            </CardDescription>
          </div>
          {getSportIcon(match.sport)}
        </div>
      </CardHeader>
      <CardContent className="flex-grow space-y-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          <span>{new Date(match.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="h-4 w-4" />
          <span>{match.time}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <BarChart2 className="h-4 w-4" /> 
            <span>{match.skillLevel}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Users className="h-4 w-4" />
          <span>{match.participants.length} / {match.maxParticipants} players</span>
        </div>
        {match.pmsEnabled && (
          <div className="flex items-center gap-2 text-sm text-primary font-semibold">
              <ShieldCheck className="h-4 w-4" />
              <span>Protected Match</span>
          </div>
        )}
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full bg-primary hover:bg-primary/90">
          <Link href={`/match/${match.id}`}>View Details</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

export default function DashboardPage() {
  const sports = ["Table Tennis", "Badminton", "Padel", "Pickleball", "Football", "Cricket", "Snooker"];
  const cities = CITIES;

  const [sportFilter, setSportFilter] = useState('all');
  const [cityFilter, setCityFilter] = useState('all');
  const [skillLevelFilter, setSkillLevelFilter] = useState('all');
  const [pmsFilter, setPmsFilter] = useState('all');

  const filteredMatches = matches.filter(match => {
    const sportMatch = sportFilter === 'all' || match.sport === sportFilter;
    const cityMatch = cityFilter === 'all' || match.city === cityFilter;
    const skillLevelMatch = skillLevelFilter === 'all' || match.skillLevel === skillLevelFilter;
    const pmsMatch = pmsFilter === 'all' 
      || (pmsFilter === 'protected' && match.pmsEnabled) 
      || (pmsFilter === 'unprotected' && !match.pmsEnabled);
    return sportMatch && cityMatch && skillLevelMatch && pmsMatch;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline">Find Your Next Match</h1>
          <p className="text-muted-foreground">Browse available games or get smart recommendations.</p>
        </div>
        <Button asChild className="bg-accent hover:bg-accent/90">
          <Link href="/create-match">
            <PlusCircle className="mr-2 h-4 w-4" />
            Create Match
          </Link>
        </Button>
      </div>
      
      <SmartRecommendations />
      
      <div className="space-y-4">
        <h2 className="text-2xl font-bold font-headline">Up-coming Matches</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select onValueChange={setSportFilter} value={sportFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by Sport" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Sports</SelectItem>
              {sports.map(sport => <SelectItem key={sport} value={sport}>{sport}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select onValueChange={setCityFilter} value={cityFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by City" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Cities</SelectItem>
              {cities.map(city => <SelectItem key={city} value={city}>{city}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select onValueChange={setSkillLevelFilter} value={skillLevelFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by Skill Level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              <SelectItem value="Beginner">Beginner</SelectItem>
              <SelectItem value="Intermediate">Intermediate</SelectItem>
              <SelectItem value="Advanced">Advanced</SelectItem>
              <SelectItem value="Pro">Pro</SelectItem>
              <SelectItem value="National">National</SelectItem>
            </SelectContent>
          </Select>
          <Select onValueChange={setPmsFilter} value={pmsFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by Match Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="protected">Protected</SelectItem>
              <SelectItem value="unprotected">Un-protected</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMatches.length > 0 ? (
            filteredMatches.map(match => (
              <MatchCard key={match.id} match={match} />
            ))
           ) : (
            <div className="col-span-full text-center py-10">
              <p className="text-muted-foreground">No matches found with the selected filters. Try adjusting your search.</p>
            </div>
           )}
        </div>
      </div>
    </div>
  );
}
