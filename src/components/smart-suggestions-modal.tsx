
'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { runSmartMatchRecommendations } from '@/app/actions/ai-actions';
import type { SmartMatchRecommendationsOutput } from '@/ai/flows/smart-match-recommendations';
import { Loader2, Sparkles, Wand2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { useRouter } from 'next/navigation';

interface SmartSuggestionsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SmartSuggestionsModal({ isOpen, onClose }: SmartSuggestionsModalProps) {
    const [loading, setLoading] = useState(false);
    const [recommendations, setRecommendations] = useState<SmartMatchRecommendationsOutput['recommendedMatches']>([]);
    const { toast } = useToast();
    const router = useRouter();

    useEffect(() => {
        if (isOpen) {
            setLoading(true);
            setRecommendations([]);
            runSmartMatchRecommendations()
                .then(data => {
                    setRecommendations(data);
                    if (data.length === 0) {
                        toast({
                            title: 'No specific recommendations found',
                            description: 'Try playing some matches to get personalized suggestions!',
                        });
                    }
                })
                .catch(err => {
                    console.error('AI suggestions error:', err);
                    toast({
                        variant: 'destructive',
                        title: 'Error getting recommendations',
                        description: 'Something went wrong. Please try again later.',
                    });
                })
                .finally(() => {
                    setLoading(false);
                });
        }
    }, [isOpen, toast]);

    const handleFindMatch = (sport: string, city: string) => {
        onClose();
        router.push(`/join-match?sport=${encodeURIComponent(sport)}&city=${encodeURIComponent(city)}`);
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                    <Wand2 className="h-5 w-5 text-primary" />
                    AI Match Recommendations
                </DialogTitle>
                <DialogDescription>
                    Based on your activity, here are some matches you might like.
                </DialogDescription>
            </DialogHeader>

            <div className="py-4 max-h-[60vh] overflow-y-auto">
                {loading ? (
                    <div className="flex justify-center items-center h-40">
                        <Loader2 className="h-8 w-8 animate-spin" />
                    </div>
                ) : recommendations.length > 0 ? (
                    <div className="space-y-4">
                        {recommendations.map((rec, index) => (
                            <Card key={index}>
                                <CardHeader>
                                    <CardTitle className='flex justify-between items-start'>
                                        <span>{rec.sport}</span>
                                        <Badge variant="outline">{rec.city}</Badge>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <p className="text-sm text-muted-foreground">{rec.reason}</p>
                                    <div>
                                        <h4 className="text-sm font-semibold mb-2">Suggested Venues:</h4>
                                        <div className="flex flex-wrap gap-2">
                                            {rec.suggestedVenues.map(venue => (
                                                <Badge key={venue} variant="secondary">{venue}</Badge>
                                            ))}
                                        </div>
                                    </div>
                                    <Button className="w-full" onClick={() => handleFindMatch(rec.sport, rec.city)}>
                                        Find a {rec.sport} Match
                                    </Button>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <div className="text-center text-muted-foreground py-10">
                        <p>No recommendations available right now.</p>
                    </div>
                )}
            </div>
        </DialogContent>
        </Dialog>
    );
}
