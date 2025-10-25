
'use client';

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, ThumbsUp, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";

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

export function QuickActionsCard({ hasPendingReviews }: { hasPendingReviews: boolean }) {
    const { toast } = useToast();

    const handleDisabledClick = () => {
        toast({
            variant: "destructive",
            title: "Action Disabled",
            description: "Please complete your pending reviews before using this feature.",
        });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
                <Button 
                    variant="outline" 
                    disabled={hasPendingReviews} 
                    onClick={hasPendingReviews ? handleDisabledClick : undefined}
                    asChild={!hasPendingReviews}
                >
                    {hasPendingReviews ? "Find a Teammate" : <Link href="#">Find a Teammate</Link>}
                </Button>
                <Button 
                    variant="outline" 
                    disabled={hasPendingReviews} 
                    onClick={hasPendingReviews ? handleDisabledClick : undefined}
                    asChild={!hasPendingReviews}
                >
                   {hasPendingReviews ? "Find a Team" : <Link href="#">Find a Team</Link>}
                </Button>
                 <Button variant="outline">Create Share Link</Button>
            </CardContent>
        </Card>
    );
}
