import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { currentUser, matches } from "@/lib/placeholder-data";
import Link from "next/link";
import { Globe, Lock } from "lucide-react";

export default function MyMatchesPage() {
    const createdMatches = matches.filter(m => m.creatorId === currentUser.id);
    const today = new Date().setHours(0, 0, 0, 0);

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold font-headline">My Created Matches</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Matches You've Organized</CardTitle>
                    <CardDescription>A record of games you've created, both past and upcoming.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Sport</TableHead>
                                <TableHead>Location</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {createdMatches.length > 0 ? createdMatches.map(match => (
                                <TableRow key={match.id}>
                                    <TableCell className="font-medium">{match.sport}</TableCell>
                                    <TableCell>{match.city}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            {match.matchType === 'private' ? <Lock className="h-4 w-4 text-muted-foreground" /> : <Globe className="h-4 w-4 text-primary" />}
                                            <span className="capitalize">{match.matchType}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>{new Date(match.date).toLocaleDateString()}</TableCell>
                                    <TableCell>
                                        <Badge variant={new Date(match.date).setHours(0,0,0,0) >= today ? "default" : "secondary"}>
                                            {new Date(match.date).setHours(0,0,0,0) >= today ? 'Upcoming' : 'Past'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="sm" asChild>
                                            <Link href={`/match/${match.id}`}>View</Link>
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            )) : (
                              <TableRow>
                                <TableCell colSpan={6} className="h-24 text-center">
                                  You haven't created any matches yet.
                                </TableCell>
                              </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
