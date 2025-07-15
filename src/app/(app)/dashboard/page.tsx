'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import SmartRecommendations from '@/components/smart-recommendations';
import CompleteProfileCard from '@/components/complete-profile-card';
import { MyMatchesTab } from '@/components/dashboard/my-matches-tab';
import { CreateMatchTab } from '@/components/dashboard/create-match-tab';
import { JoinMatchTab } from '@/components/dashboard/join-match-tab';
import { LeaderboardTab } from '@/components/dashboard/leaderboard-tab';
import { ProfileTab } from '@/components/dashboard/profile-tab';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';

export default function DashboardPage() {
  const { toast } = useToast();
  const [showCompleteProfileModal, setShowCompleteProfileModal] = useState(false);

  const showMessage = (title: string, description: string) => {
    toast({ title, description });
  };

  return (
    <div className="space-y-8">
       <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline">Dashboard</h1>
          <p className="text-muted-foreground">Manage your matches and profile.</p>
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

      <Tabs defaultValue="matches" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-5">
          <TabsTrigger value="matches">My Matches</TabsTrigger>
          <TabsTrigger value="createMatch">Create Match</TabsTrigger>
          <TabsTrigger value="joinMatch">Join Match</TabsTrigger>
          <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
          <TabsTrigger value="profile">Profile</TabsTrigger>
        </TabsList>
        <TabsContent value="matches">
          <MyMatchesTab showMessage={(msg) => showMessage('Matches', msg)} />
        </TabsContent>
        <TabsContent value="createMatch">
          <CreateMatchTab showMessage={(msg) => showMessage('Create Match', msg)} />
        </TabsContent>
        <TabsContent value="joinMatch">
           <JoinMatchTab showMessage={(msg) => showMessage('Join Match', msg)} />
        </TabsContent>
        <TabsContent value="leaderboard">
          <LeaderboardTab showMessage={(msg) => showMessage('Leaderboard', msg)} />
        </TabsContent>
        <TabsContent value="profile">
          <ProfileTab 
              showMessage={(msg) => showMessage('Profile', msg)} 
              setShowCompleteProfileModal={setShowCompleteProfileModal} 
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}