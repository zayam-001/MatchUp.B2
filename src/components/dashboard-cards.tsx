
'use client';

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, ArrowRight, Star, ThumbsUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { Avatar, AvatarFallback } from "./ui/avatar";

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

export function SmartSuggestionsCard() {
    return (
        <Card className="bg-accent text-accent-foreground">
            <CardHeader>
                <CardTitle>Get AI Smart Suggestions</CardTitle>
                <CardDescription className="text-accent-foreground/80">Let ZENIX find the perfect match for your skill and style.</CardDescription>
            </CardHeader>
            <CardContent>
                <Button variant="secondary" className="w-full">Explore AI Matches</Button>
            </CardContent>
        </Card>
    );
}

const pendingReviews = [
    { match: "Padel at The Arena", with: "Ali Khan" },
    { match: "Cricket at United Sports", with: "Sara Ahmed" },
];

export function PendingReviewsCard() {
    return (
        <Card className="border-destructive/50">
            <CardHeader>
                <div className="flex items-center gap-3">
                    <AlertCircle className="h-6 w-6 text-destructive" />
                    <div>
                        <CardTitle className="text-destructive">Action Required: Pending Reviews</CardTitle>
                        <CardDescription>You must complete your pending reviews to create or join new matches.</CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                {pendingReviews.map((review, index) => (
                    <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-secondary/30">
                        <div>
                             <p className="font-semibold text-sm">{review.match}</p>
                             <p className="text-xs text-muted-foreground">Played with {review.with}</p>
                        </div>
                        <div className="flex items-center gap-2">
                             <Button variant="ghost" size="icon" className="hover:bg-green-500/10 text-green-500">
                                <ThumbsUp className="h-5 w-5" />
                            </Button>
                             <Button variant="ghost" size="icon" className="hover:bg-yellow-500/10 text-yellow-500">
                                <Star className="h-5 w-5" />
                            </Button>
                        </div>
                    </div>
                ))}
            </CardContent>
        </Card>
    )
}
