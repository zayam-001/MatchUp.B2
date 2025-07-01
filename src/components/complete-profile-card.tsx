
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UserCheck } from 'lucide-react';

export default function CompleteProfileCard() {
    return (
        <Card className="bg-primary-foreground border-primary/50">
            <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                <div className="bg-primary/10 p-3 rounded-full">
                    <UserCheck className="h-6 w-6 text-primary" />
                </div>
                <div>
                    <CardTitle className="font-headline text-lg">Complete Your Profile</CardTitle>
                    <CardDescription>
                        Set your display name and skill level to get better match recommendations.
                    </CardDescription>
                </div>
            </CardHeader>
            <CardContent>
                <Button asChild>
                    <Link href="/profile">Go to Profile</Link>
                </Button>
            </CardContent>
        </Card>
    );
}
