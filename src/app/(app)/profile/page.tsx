import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { currentUser, matches } from "@/lib/placeholder-data";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { BarChart2, Mail, Edit } from "lucide-react";

export default function ProfilePage() {
    const userMatches = matches.filter(m => m.participants.some(p => p.id === currentUser.id));
    const createdMatches = matches.filter(m => m.creatorId === currentUser.id);
    const today = new Date().setHours(0, 0, 0, 0);

    return (
        <div className="space-y-8">
             <h1 className="text-3xl font-bold font-headline">My Profile</h1>
            <div className="grid gap-8 md:grid-cols-3">
                <div className="md:col-span-1">
                    <Card>
                        <CardHeader className="items-center text-center">
                            <Avatar className="h-24 w-24 mb-4">
                                <AvatarImage src={currentUser.avatarUrl} alt={currentUser.name} />
                                <AvatarFallback className="text-3xl">{currentUser.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <CardTitle className="font-headline">{currentUser.name}</CardTitle>
                            <CardDescription>
                                <Badge variant="outline">{currentUser.skillLevel}</Badge>
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="text-sm space-y-3">
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <Mail className="h-4 w-4" />
                                <span>{currentUser.email}</span>
                            </div>
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <BarChart2 className="h-4 w-4" />
                                <span>Joined {userMatches.length} matches</span>
                            </div>
                             <Button variant="outline" className="w-full mt-4">
                                <Edit className="mr-2 h-4 w-4" />
                                Edit Profile
                            </Button>
                        </CardContent>
                    </Card>
                </div>
                <div className="md:col-span-2 space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle className="font-headline">Match History</CardTitle>
                            <CardDescription>A record of games you've participated in.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Sport</TableHead>
                                        <TableHead>Location</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead className="text-right">Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {userMatches.length > 0 ? userMatches.map(match => (
                                        <TableRow key={match.id}>
                                            <TableCell className="font-medium">{match.sport}</TableCell>
                                            <TableCell>{match.city}</TableCell>
                                            <TableCell>{new Date(match.date).toLocaleDateString()}</TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="ghost" size="sm" asChild>
                                                    <Link href={`/match/${match.id}`}>View</Link>
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    )) : (
                                      <TableRow>
                                        <TableCell colSpan={4} className="h-24 text-center">
                                          No match history yet.
                                        </TableCell>
                                      </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle className="font-headline">My Matches</CardTitle>
                            <CardDescription>A record of games you've created.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Sport</TableHead>
                                        <TableHead>Location</TableHead>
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
                                        <TableCell colSpan={5} className="h-24 text-center">
                                          You haven't created any matches yet.
                                        </TableCell>
                                      </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
