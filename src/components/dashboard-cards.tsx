
'use client';

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function UpcomingMatchesCard() {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>Upcoming Matches</CardTitle>
                    <CardDescription>Matches you created or joined</CardDescription>
                </div>
                <div className="px-3 py-1 text-sm font-semibold bg-primary/10 text-primary rounded-full">4 live</div>
            </CardHeader>
            <CardContent>
                {/* Placeholder for matches list */}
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

export function QuickActionsCard() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
                <Button variant="outline">Find a Teammate</Button>
                <Button variant="outline">Find a Team</Button>
                <Button variant="outline">Open ZENIX</Button>
                <Button variant="outline">Create Share Link</Button>
            </CardContent>
        </Card>
    );
}

export function ZenixSnapshotCard() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>ZENIX Snapshot</CardTitle>
                <CardDescription>Try chat-mode for personalized match suggestions and wellness tips.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col sm:flex-row gap-2">
                <Button className="w-full">Open ZENIX</Button>
                <Button variant="outline" className="w-full">Join ZENIX Waitlist</Button>
            </CardContent>
        </Card>
    );
}
