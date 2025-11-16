'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import type { Venue } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, MapPin, BadgeDollarSign } from 'lucide-react';
import { Separator } from './ui/separator';

interface VenueSuggestionCardProps {
    venue: Venue;
    matchDetails: Record<string, any>;
}

export default function VenueSuggestionCard({ venue, matchDetails }: VenueSuggestionCardProps) {
    const router = useRouter();

    const handleSelectVenue = (courtId: string, courtName: string, pricePerHour: number) => {
        const params = new URLSearchParams({
            ...matchDetails,
            sportName: matchDetails.sport, // Pass sportName correctly
            venueId: venue.id,
            venueName: venue.name,
            courtId,
            courtName,
            pricePerHour: String(pricePerHour),
            city: venue.city,
        });

        // Determine next step based on match type
        if (matchDetails.matchType === 'Competitive') {
            router.push(`/create-match/confirm-points?${params.toString()}`);
        } else {
            router.push(`/create-match/payment?${params.toString()}`);
        }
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
            <CardContent className="flex-grow flex flex-col justify-between">
                <div>
                    <h4 className="font-semibold mb-2 text-sm">Available Courts:</h4>
                    <div className="space-y-2">
                        {venue.courts.filter(c => venue.sports.includes(matchDetails.sport)).map(court => (
                             <div key={court.id}>
                                <div className="flex justify-between items-center gap-2">
                                    <p className="text-sm">{court.name}</p>
                                    <Button size="sm" onClick={() => handleSelectVenue(court.id, court.name, court.pricePerHour)}>
                                        <BadgeDollarSign className="mr-2 h-4 w-4" />
                                        {(court.pricePerHour * (matchDetails.duration / 60)).toLocaleString()} - Select
                                    </Button>
                                </div>
                             </div>
                        ))}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
