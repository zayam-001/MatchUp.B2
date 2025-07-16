
'use client';

import { useState, useEffect } from "react";
import { useAuth } from "@/context/auth-provider";
import { collection, query, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MatchDetailView } from "./match-detail-view";
import { Badge } from "../ui/badge";
import { FirebaseError } from "firebase/app";

export const MyMatchesTab = ({ showMessage }: { showMessage: (msg: string, type?: string) => void }) => {
  const { user } = useAuth();
  const [myMatches, setMyMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMatch, setSelectedMatch] = useState<any | null>(null);

  useEffect(() => {
    if (!db || !user?.uid) {
        setLoading(false);
        return;
    }
    const matchesRef = collection(db, `matches`);
    const q = query(matchesRef);

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const matchesData = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(match => match.participants && match.participants.some((p: any) => p.userId === user.uid));
      setMyMatches(matchesData);
      setLoading(false);
    }, (error) => {
        if (error instanceof FirebaseError && error.code === 'unavailable') {
            console.log("Could not fetch matches: client is offline.");
            showMessage("You are offline. Your matches cannot be loaded.", 'default');
        } else {
            console.error("Error fetching my matches:", error);
            showMessage("Failed to load your matches.", 'error');
        }
        setLoading(false);
    });

    return () => unsubscribe();
  }, [user?.uid, showMessage]);

  if (selectedMatch) {
    return <MatchDetailView match={selectedMatch} onBack={() => setSelectedMatch(null)} showMessage={showMessage} />;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">My Matches</CardTitle>
        <CardDescription>All the matches you have joined or created.</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-48 w-full"/>)}
            </div>
        ) : myMatches.length === 0 ? (
            <div className="text-center py-10">
                <p className="text-muted-foreground">You haven't joined any matches yet.</p>
            </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myMatches.map(match => (
              <Card key={match.id} className="flex flex-col">
                <CardHeader>
                    <CardTitle>{match.sport}</CardTitle>
                    <CardDescription>{match.venue}</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow space-y-2">
                  <p className="text-sm">Date: {new Date(match.date).toLocaleDateString()}</p>
                  <p className="text-sm">Time: {match.time} ({match.duration} mins)</p>
                  <p className="text-sm">Status: <Badge variant={match.status === 'completed' ? 'secondary' : 'default'}>{match.status}</Badge></p>
                  <p className="text-sm">PMS: <Badge variant={match.isPMS ? 'default' : 'secondary'}>{match.isPMS ? 'Enabled' : 'Disabled'}</Badge></p>
                </CardContent>
                <div className="p-6 pt-0">
                    <Button onClick={() => setSelectedMatch(match)} className="w-full">
                        View Details & Chat
                    </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
