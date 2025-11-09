
'use client';

import { Suspense, useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Calendar, Clock, MapPin, Tag, ShieldCheck } from 'lucide-react';
import { format } from 'date-fns';
import { PaymentForm } from '@/components/payment-form';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { createMatch } from '@/app/actions/ai-actions';
import { useToast } from '@/hooks/use-toast';
import type { Match } from '@/lib/types';
import { useAuth } from '@/context/auth-provider';

function PaymentPageContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { user } = useAuth();
    const { toast } = useToast();
    const [formattedDate, setFormattedDate] = useState('');

    // Reconstruct the match details from search params
    const matchDetails = {
        sportName: searchParams.get('sport') || '',
        dateTime: searchParams.get('date') || new Date().toISOString(),
        time: searchParams.get('time') || '',
        duration: Number(searchParams.get('duration')) || 90,
        venue: searchParams.get('venueName') || '',
        pricePerHour: Number(searchParams.get('pricePerHour')) || 0,
        pmsEnabled: searchParams.get('pmsEnabled') === 'true',
        matchType: searchParams.get('matchType') as 'public' | 'private' || 'public',
        skillLevel: searchParams.get('skillLevel') as Match['skillLevel'] || 'All Levels',
        maxParticipants: Number(searchParams.get('maxParticipants')) || 2,
        location: searchParams.get('city') || '',
    };
    
    useEffect(() => {
        if (matchDetails.date) {
            const date = new Date(matchDetails.date);
            const [hours, minutes] = matchDetails.time.split(':');
            date.setHours(parseInt(hours));
            date.setMinutes(parseInt(minutes));
            setFormattedDate(format(date, 'EEEE, d MMMM yyyy, p'));
        }
    }, [matchDetails.date, matchDetails.time]);


    const totalCost = (matchDetails.pricePerHour || 0) * (matchDetails.duration / 60);
    const pmsFee = matchDetails.pmsEnabled ? totalCost * 0.02 : 0;
    const finalAmount = totalCost + pmsFee;

    const handleConfirmPayment = async () => {
        if (!user) {
             toast({
                variant: "destructive",
                title: "Authentication Error",
                description: "You must be logged in to create a match. Please log in and try again."
            });
            router.push('/login');
            return;
        }

        try {
            const date = new Date(matchDetails.date);
            const [hours, minutes] = matchDetails.time.split(':');
            date.setHours(parseInt(hours));
            date.setMinutes(parseInt(minutes));

            // The data passed to createMatch must match the Omit type
            const matchCreationData = {
                ...matchDetails,
                dateTime: date.toISOString(),
                isPublic: matchDetails.matchType === 'public',
            };

            const { matchId } = await createMatch(matchCreationData, user.uid);
            
            const confirmationParams = new URLSearchParams();
            confirmationParams.set('isPrivate', (matchDetails.matchType !== 'public').toString());
            confirmationParams.set('sportName', matchDetails.sportName);
            confirmationParams.set('matchId', matchId);

            router.push(`/create-match/confirmation?${confirmationParams.toString()}`);

        } catch (error) {
            console.error("Failed to create match:", error);
            const errorMessage = error instanceof Error ? error.message : "There was a problem saving your match. Please try again.";
            toast({
                variant: "destructive",
                title: "Error creating match",
                description: errorMessage,
            })
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold font-headline">Confirm & Pay (Step 3 of 3)</h1>
                    <p className="text-muted-foreground">Finalize your booking by completing the payment.</p>
                </div>
                 <Button variant="outline" onClick={() => router.back()}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Venues
                </Button>
            </div>
            <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="font-headline">Booking Summary</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm">
                            <div className="flex items-center gap-3">
                                <Tag className="h-5 w-5 text-primary" />
                                <div>
                                    <p className="font-semibold">{matchDetails.sportName}</p>
                                    <p className="text-muted-foreground">{matchDetails.matchType === 'public' ? 'Public Match' : 'Private Match'}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <MapPin className="h-5 w-5 text-primary" />
                                <div>
                                    <p className="font-semibold">{matchDetails.venue}</p>
                                    <p className="text-muted-foreground">{searchParams.get('courtName') || ''}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <Calendar className="h-5 w-5 text-primary" />
                                <div>
                                    {formattedDate ? (
                                        <p className="font-semibold">{formattedDate}</p>
                                    ) : (
                                        <Skeleton className="h-5 w-40" />
                                    )}
                                </div>
                            </div>
                             <div className="flex items-center gap-3">
                                <Clock className="h-5 w-5 text-primary" />
                                <div>
                                    <p className="font-semibold">{matchDetails.duration} mins</p>
                                </div>
                            </div>

                            <Separator />

                            <div className="space-y-2">
                                <div className="flex justify-between">
                                    <span>Court Cost</span>
                                    <span>Rs. {totalCost.toLocaleString()}</span>
                                </div>
                                {matchDetails.pmsEnabled && (
                                     <div className="flex justify-between text-primary">
                                        <span className="flex items-center gap-1"><ShieldCheck className="h-4 w-4"/>PMS Fee (2%)</span>
                                        <span>Rs. {pmsFee.toLocaleString()}</span>
                                    </div>
                                )}
                                <div className="flex justify-between font-bold text-base">
                                    <span>Total Amount</span>
                                    <span>Rs. {finalAmount.toLocaleString()}</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
                <div>
                    <PaymentForm onPaymentSuccess={handleConfirmPayment} />
                </div>
            </div>
        </div>
    )
}


export default function PaymentPage() {
    return (
        <Suspense>
            <PaymentPageContent />
        </Suspense>
    );
}
