
'use client';

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, ThumbsUp, Star, Bell, Check, X, Bot, Sparkles, Home } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { useAuth } from "@/context/auth-provider";
import { Skeleton } from "./ui/skeleton";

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
    const { userProfile } = useAuth();
    return (
        <Card>
            <CardHeader>
                <CardTitle>Leaderboard Snapshot</CardTitle>
            </CardHeader>
            <CardContent className="flex justify-around items-center text-center">
                <div className="flex flex-col items-center gap-1">
                    <Home className="h-6 w-6 text-primary" />
                    <p className="text-sm font-bold font-headline truncate max-w-[120px]">
                        {userProfile?.homeClubName || <Skeleton className="h-5 w-24" />}
                    </p>
                    <p className="text-xs text-muted-foreground">Your Home Club</p>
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
    // In a real implementation, you would fetch this data.
    const notifications = {
        joinRequests: 0,
        newMessages: 0,
        requestUpdates: 0,
    };
    const totalNew = notifications.joinRequests + notifications.newMessages + notifications.requestUpdates;

    const renderEmptyState = (message: string) => (
        <div className="text-center text-muted-foreground p-8">
            {message}
        </div>
    );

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
                        <TabsTrigger value="request-updates">My Requests</TabsTrigger>
                    </TabsList>
                    <TabsContent value="join-requests">
                        {renderEmptyState("No new join requests.")}
                    </TabsContent>
                    <TabsContent value="new-messages">
                        {renderEmptyState("You have no new messages.")}
                    </TabsContent>
                    <TabsContent value="request-updates">
                        {renderEmptyState("No updates on your requests.")}
                    </TabsContent>
                </Tabs>
            </CardContent>
        </Card>
    );
}

interface ZenixCardProps {
    onOpenZenix?: () => void;
}

export function ZenixCard({ onOpenZenix }: ZenixCardProps) {
    const { toast } = useToast();

    const handleWaitlistClick = () => {
        toast({
            title: "You're on the list!",
            description: "We'll notify you when ZENIX Coaching is available.",
        });
    };
    
    return (
        <Card>
            <CardHeader>
                <div className="flex items-center gap-2">
                    <Bot className="h-6 w-6 text-primary" />
                    <CardTitle className="font-headline text-xl">ZENIX AI</CardTitle>
                </div>
                <CardDescription>
                    Your AI assistant for personalized match suggestions, wellness tips, and more.
                </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
                <Button variant="outline" className="flex-1" onClick={onOpenZenix}>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Try ZENIX Beta
                </Button>
                <Button className="flex-1" onClick={handleWaitlistClick}>
                    Get Coaching Updates
                </Button>
            </CardContent>
        </Card>
    )
}
