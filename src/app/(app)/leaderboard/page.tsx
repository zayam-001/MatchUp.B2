import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { leaderboardProfiles } from "@/lib/placeholder-data";
import { Trophy } from "lucide-react";

export default function LeaderboardPage() {
  const sortedProfiles = [...leaderboardProfiles].sort((a, b) => b.wins - a.wins);

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">Leaderboard</h1>
      <Card>
        <CardHeader>
          <CardTitle>Top Players</CardTitle>
          <CardDescription>Check out the top performers in the community, ranked by wins.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px] text-center">Rank</TableHead>
                <TableHead>Player</TableHead>
                <TableHead>Skill Level</TableHead>
                <TableHead className="text-center">Wins</TableHead>
                <TableHead className="text-center">Matches Played</TableHead>
                <TableHead className="text-right">Attendance</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedProfiles.map((profile, index) => (
                <TableRow key={profile.id}>
                  <TableCell className="font-bold text-lg text-muted-foreground">
                    <div className="flex items-center justify-center">
                      {index === 0 && <Trophy className="mr-2 h-6 w-6 text-yellow-400" />}
                      {index === 1 && <Trophy className="mr-2 h-6 w-6 text-slate-400" />}
                      {index === 2 && <Trophy className="mr-2 h-6 w-6 text-yellow-700" />}
                      <span>{index + 1}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={profile.avatarUrl} alt={profile.displayName} />
                        <AvatarFallback>{profile.displayName.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{profile.displayName}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{profile.skillLevel}</Badge>
                  </TableCell>
                  <TableCell className="text-center font-semibold">{profile.wins}</TableCell>
                  <TableCell className="text-center">{profile.matchesPlayed}</TableCell>
                  <TableCell className="text-right">{(profile.attendanceRate * 100).toFixed(0)}%</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
