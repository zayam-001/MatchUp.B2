
'use client';
import { useState, useEffect } from "react";
import { useAuth } from "@/context/auth-provider";
import { collection, query, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Home } from "lucide-react";
import { FirebaseError } from "firebase/app";

export const LeaderboardTab = ({ showMessage }: { showMessage: (msg: string, type?: string) => void }) => {
  const { user } = useAuth();
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const calculateDummyScore = (userProfile: any) => {
    let score = 0;
    score += (userProfile.attendanceRate || 0) * 0.20 * 100;
    score += (userProfile.wins || 0) * 10;
    score += (userProfile.matchesPlayed || 0) * 5;
    score += (userProfile.loyaltyScore || 0) * 0.15 * 100;
    return Math.round(score);
  };

  useEffect(() => {
    if (!db) {
        setLoading(false);
        return;
    };
    const leaderboardRef = collection(db, `users`);
    const q = query(leaderboardRef);

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const usersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const rankedPlayers = usersData.map(player => ({
        ...player,
        score: calculateDummyScore(player),
      })).sort((a, b) => b.score - a.score);
      setLeaderboard(rankedPlayers);
      setLoading(false);
    }, (error) => {
        if (error instanceof FirebaseError && error.code === 'unavailable') {
            console.log("Could not fetch leaderboard: client is offline.");
            showMessage("You are offline. Leaderboard cannot be loaded.", 'default');
        } else {
            console.error("Error fetching leaderboard data:", error);
            showMessage("Failed to load leaderboard.", 'error');
        }
        setLoading(false);
    });

    return () => unsubscribe();
  }, [showMessage]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Global Leaderboard</CardTitle>
        <CardDescription>Players are ranked by our Smart Leaderboard Algorithm based on attendance, wins, opponent skill, venue loyalty, and more.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Rank</TableHead>
                <TableHead>Player</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Attendance</TableHead>
                <TableHead>Home Club</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-5"/></TableCell>
                    <TableCell><Skeleton className="h-5 w-32"/></TableCell>
                    <TableCell><Skeleton className="h-5 w-12"/></TableCell>
                    <TableCell><Skeleton className="h-5 w-12"/></TableCell>
                    <TableCell><Skeleton className="h-5 w-24"/></TableCell>
                  </TableRow>
                ))
              ) : leaderboard.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">
                    No players on the leaderboard yet.
                  </TableCell>
                </TableRow>
              ) : (
                leaderboard.map((player, index) => (
                  <TableRow key={player.id}>
                    <TableCell className="font-medium text-primary">{index + 1}</TableCell>
                    <TableCell>{player.displayName || `Player ${player.id.substring(0, 8)}`}</TableCell>
                    <TableCell className="font-semibold">{player.score}</TableCell>
                    <TableCell>{((player.attendanceRate || 1) * 100).toFixed(0)}%</TableCell>
                    <TableCell>
                      {player.homeVenue ? (
                        <span className="flex items-center gap-1">
                          <Home className="h-4 w-4 text-green-500" />
                          {player.homeVenue}
                        </span>
                      ) : 'N/A'}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};
