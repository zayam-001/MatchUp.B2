
'use client';

import { Suspense, useState, useEffect } from 'react';
import { useParams, useRouter, notFound } from 'next/navigation';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Match } from '@/lib/types';
import { useAuth } from '@/context/auth-provider';
import { useToast } from '@/hooks/use-toast';
import { joinMatch } from '@/app/actions/match-actions';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PaymentForm } from '@/components/payment-form';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Calendar, Clock, MapPin, Tag, ShieldCheck, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

function JoinPaymentContent() {
    const params = useParams();
    const router = useRouter();
    const { user, loading: authLoading } = useAuth();
    const { toast } = useToast();
    const matchId = params.id as string;
    
    const [match, setMatch] = useState<Match | null>(null);
    const [loading, setLoading] = useState(true);
    const [formattedDate, setFormattedDate] = useState('');

    useEffect(() => {
        if (!matchId) return;
        const fetchMatch = async () => {
            const matchDocRef = doc(db, 'matches', matchId);
            const matchSnap = await getDoc(matchDocRef);
            if (matchSnap.exists()) {
                const matchData = { id: matchSnap.id, ...matchSnap.data() } as Match;
                setMatch(matchData);
                if (matchData.date) {
                    setFormattedDate(format(new Date(matchData.date), 'EEEE, d MMMM yyyy'));
                }
            } else {
                notFound();
            }
            setLoading(false);
        };
        fetchMatch();
    }, [matchId]);

    const handleConfirmPayment = async () => {
        if (!user) {
            toast({ variant: "destructive", title: "Authentication Error", description: "You must be logged in to join." });
            router.push('/login');
            return;
        }
        if (!match) {
            toast({ variant: "destructive", title: "Error", description: "Match details not found." });
            return;
        }

        try {
            await joinMatch(match.id, user.uid);
            toast({ title: 'Successfully Joined!', description: `You're in for the ${match.sport} match.` });
            router.push(`/match/${match.id}`);
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred.";
            toast({ variant: 'destructive', title: 'Failed to Join Match', description: errorMessage });
        }
    };
    
    if (loading || authLoading) {
        return <Loader2 className="mx-auto my-10 h-10 w-10 animate-spin" />;
    }
    
    if (!match) return null;

    const pmsFee = match.pmsEnabled ? 500 : 0; // Example fixed PMS fee
    const finalAmount = pmsFee;

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold font-headline">Join Match & Pay</h1>
                    <p className="text-muted-foreground">Confirm your spot by completing the payment.</p>
                </div>
                <Button variant="outline" onClick={() => router.back()}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Match
                </Button>
            </div>
            <div className="grid md:grid-cols-2 gap-8">
                <div>
                    <Card>
                        <CardHeader>
                            <CardTitle className="font-headline">Match Summary</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm">
                            <div className="flex items-center gap-3">
                                <Tag className="h-5 w-5 text-primary" />
                                <p className="font-semibold">{match.sport}</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <MapPin className="h-5 w-5 text-primary" />
                                <p className="font-semibold">{match.venue}, {match.city}</p>
                            </div>
                             <div className="flex items-center gap-3">
                                <Calendar className="h-5 w-5 text-primary" />
                                 <p className="font-semibold">{formattedDate}</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <Clock className="h-5 w-5 text-primary" />
                                <p className="font-semibold">{match.time} ({match.duration} mins)</p>
                            </div>
                            <Separator />
                            <div className="space-y-2">
                                {match.pmsEnabled && (
                                    <div className="flex justify-between text-primary">
                                        <span className="flex items-center gap-1"><ShieldCheck className="h-4 w-4"/>PMS Fee</span>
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
    );
}

export default function JoinPaymentPage() {
    return (
        <Suspense fallback={<Loader2 className="mx-auto my-10 h-10 w-10 animate-spin" />}>
            <JoinPaymentContent />
        </Suspense>
    );
}
