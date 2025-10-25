
'use client';

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, ThumbsUp, Star, Bell } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

export function UpcomingMatchesCard() {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>Upcoming Matches</CardTitle>
                    <CardDescription>Matches you created or joined</CardDescription>
                </div>
                 <Link href="/my-matches">
                    <Button variant="ghost" size="sm">View All <ArrowRight className="ml-2 h-4 w-4"/></Button>
                </Link>
            </CardHeader>
            <CardContent>
                <div className="text-sm text-muted-foreground">Your upcoming matches will appear here.</div>
            </CardContent>
        </Card>
    );
}

export function LeaderboardSnapshotCard() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Leaderboard Snapshot</CardTitle>
            </CardHeader>
            <CardContent className="flex justify-around items-center text-center">
                <div>
                    <p className="text-2xl font-bold font-headline">#8</p>
                    <p className="text-xs text-muted-foreground">Your Club Rank</p>
                </div>
                <div>
                    <p className="text-2xl font-bold font-headline">3</p>
                    <p className="text-xs text-muted-foreground">Matches this week</p>
                </div>
                <div>
                    <p className="text-2xl font-bold font-headline">68%</p>
                    <p className="text-xs text-muted-foreground">Win Rate</p>
                </div>
            </CardContent>
        </Card>
    );
}

export function NotificationsCard() {
    // Placeholder data
    const notifications = {
        joinRequests: 0,
        newMessages: 0,
        requestUpdates: 1,
    };
    const totalNew = notifications.joinRequests + notifications.newMessages + notifications.requestUpdates;

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Bell className="h-5 w-5 text-primary" />
                        <CardTitle className="font-headline text-xl">Notifications</CardTitle>
                    </div>
                    {totalNew > 0 && <Badge>{totalNew} New</Badge>}
                </div>
            </CardHeader>
            <CardContent>
                <Tabs defaultValue="join-requests">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="join-requests">Join Requests ({notifications.joinRequests})</TabsTrigger>
                        <TabsTrigger value="new-messages">New Messages ({notifications.newMessages})</TabsTrigger>
                        <TabsTrigger value="request-updates">My Request Updates ({notifications.requestUpdates})</TabsTrigger>
                    </TabsList>
                    <TabsContent value="join-requests">
                        <div className="text-center text-muted-foreground p-8">
                            No new join requests.
                        </div>
                    </TabsContent>
                    <TabsContent value="new-messages">
                        <div className="text-center text-muted-foreground p-8">
                            You have no new messages.
                        </div>
                    </TabsContent>
                    <TabsContent value="request-updates">
                         <div className="text-center text-muted-foreground p-8">
                            Your request to join "Padel Night" was accepted.
                        </div>
                    </TabsContent>
                </Tabs>
            </CardContent>
        </Card>
    );
}
