
'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { runSmartMatchRecommendations } from '@/app/actions/ai-actions';
import type { Match } from '@/lib/types';
import { Loader2, Wand2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import MatchCard from './match-card';
import { useRouter } from 'next/navigation';

interface SmartSuggestionsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SmartSuggestionsModal({ isOpen, onClose }: SmartSuggestionsModalProps) {
    const [loading, setLoading] = useState(false);
    const [recommendations, setRecommendations] = useState<Match[]>([]);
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

    const handleCardClick = (matchId: string) => {
        onClose();
        router.push(`/match/${matchId}`);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-4xl">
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
                    <div className="flex justify-center items-center h-60">
                        <Loader2 className="h-8 w-8 animate-spin" />
                    </div>
                ) : recommendations.length > 0 ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {recommendations.map((match) => (
                           <div key={match.id} onClick={() => handleCardClick(match.id)} className="cursor-pointer">
                             <MatchCard match={match} />
                           </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center text-muted-foreground py-10 h-60 flex flex-col justify-center items-center">
                        <h3 className="font-semibold text-lg">No Recommendations Found</h3>
                        <p className="text-sm">We couldn't find any specific matches right now. Check back later!</p>
                    </div>
                )}
            </div>
        </DialogContent>
        </Dialog>
    );
}
