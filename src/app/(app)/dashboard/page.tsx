
'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PlusCircle, UserCheck } from 'lucide-react';
import SmartRecommendations from '@/components/smart-recommendations';
import { CITIES } from '@/lib/location-data';
import CompleteProfileCard from '@/components/complete-profile-card';

export default function DashboardPage() {
  const sports = ["Table Tennis", "Badminton", "Padel", "Pickleball", "Football", "Cricket", "Snooker"];
  const cities = CITIES;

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

      <CompleteProfileCard />
      
      <SmartRecommendations />
      
      <div className="space-y-4">
        <h2 className="text-2xl font-bold font-headline">Up-coming Matches</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select defaultValue="all">
            <SelectTrigger>
              <SelectValue placeholder="Sports Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Sports</SelectItem>
              {sports.map(sport => <SelectItem key={sport} value={sport}>{sport}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select defaultValue="all">
            <SelectTrigger>
              <SelectValue placeholder="Select City" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Cities</SelectItem>
              {cities.map(city => <SelectItem key={city} value={city}>{city}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select defaultValue="all">
            <SelectTrigger>
              <SelectValue placeholder="Skill Level" />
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
          <Select defaultValue="all">
            <SelectTrigger>
              <SelectValue placeholder="Match Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="protected">Protected</SelectItem>
              <SelectItem value="unprotected">Un-protected</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="col-span-full text-center py-16 border-2 border-dashed rounded-lg">
            <h3 className="text-lg font-semibold">No Matches Yet</h3>
            <p className="text-muted-foreground mt-1">
                There are no up-coming matches right now.
            </p>
            <Button asChild className="mt-4">
                <Link href="/create-match">
                <PlusCircle className="mr-2 h-4 w-4" />
                    Create the First Match
                </Link>
            </Button>
        </div>
      </div>
    </div>
  );
}
