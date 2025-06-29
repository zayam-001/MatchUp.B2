'use client';

import { Suspense, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PartyPopper, Copy, ArrowRight, Home } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

function ConfirmationContent() {
    const searchParams = useSearchParams();
    const { toast } = useToast();

    const details = useMemo(() => ({
        matchType: searchParams.get('matchType') || 'public',
        sport: searchParams.get('sport') || 'match',
        // Generate a dummy match ID for the link
        matchId: `match_${Math.random().toString(36).substr(2, 9)}`,
    }), [searchParams]);

    const shareableLink = `${window.location.origin}/match/${details.matchId}`;

    const handleCopyLink = () => {
        navigator.clipboard.writeText(shareableLink);
        toast({
            title: "Link Copied!",
            description: "The invite link is now in your clipboard.",
        });
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-8">
            <PartyPopper className="h-20 w-20 text-primary" />
            <div className="space-y-2">
                <h1 className="text-4xl font-bold font-headline">Match Created!</h1>
                <p className="text-muted-foreground text-lg">Your {details.sport} match is all set up and ready to go.</p>
            </div>
            
            {details.matchType === 'private' && (
                 <Card className="w-full max-w-md">
                    <CardHeader>
                        <CardTitle className="font-headline">Your Private Invite Link</CardTitle>
                        <CardDescription>Share this link with your friends to invite them to the match.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex items-center gap-2">
                        <Badge variant="outline" className="text-sm truncate p-2 flex-grow">{shareableLink}</Badge>
                        <Button variant="ghost" size="icon" onClick={handleCopyLink}>
                            <Copy className="h-5 w-5" />
                        </Button>
                    </CardContent>
                </Card>
            )}

            <div className="flex gap-4">
                 <Button variant="outline" asChild>
                    <Link href="/dashboard">
                        <Home className="mr-2 h-4 w-4" />
                        Go to Dashboard
                    </Link>
                </Button>
                <Button className="bg-accent hover:bg-accent/90" asChild>
                    <Link href={`/match/${details.matchId}`}>
                        View Match Details
                        <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                </Button>
            </div>
        </div>
    );
}

export default function ConfirmationPage() {
    return (
        <Suspense>
            <ConfirmationContent />
        </Suspense>
    );
}
