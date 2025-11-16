
'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import type { Venue } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, MapPin, Check } from 'lucide-react';
import { Separator } from './ui/separator';

interface VenueSuggestionCardProps {
    venue: Venue;
    matchDetails: Record<string, any>;
}

export default function VenueSuggestionCard({ venue, matchDetails }: VenueSuggestionCardProps) {
    const router = useRouter();

    const handleSelectVenue = () => {
        const params = new URLSearchParams({
            ...matchDetails,
            venue: venue.name,
            location: `${venue.area}, ${venue.city}`, // Combine area and city for a full location
        });

        router.push(`/create-match/confirm-points?${params.toString()}`);
    };

    return (
        <Card className="flex flex-col">
            <div className="relative h-48 w-full">
                <Image src={venue.imageUrl} alt={venue.name} layout="fill" objectFit="cover" className="rounded-t-lg" data-ai-hint={venue.imageHint} />
            </div>
            <CardHeader>
                <CardTitle className="font-headline">{venue.name}</CardTitle>
                <CardDescription className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" /> {venue.area}, {venue.city}
                    </div>
                    <Badge variant="outline" className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                        {venue.rating.toFixed(1)}
                    </Badge>
                </CardDescription>
            </CardHeader>
            <CardContent className="flex-grow flex flex-col justify-end">
                 <Button className="w-full" onClick={handleSelectVenue}>
                    <Check className="mr-2 h-4 w-4" />
                    Select this Venue
                </Button>
            </CardContent>
        </Card>
    );
}
