
'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from './ui/button';
import { runSmartMatchRecommendations } from '@/app/actions/ai-actions';
import { Loader2, Wand2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface SmartSuggestionsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SmartSuggestionsModal({ isOpen, onClose }: SmartSuggestionsModalProps) {
    const [loading, setLoading] = useState(false);
    const [suggestions, setSuggestions] = useState<any[]>([]);
    const { toast } = useToast();

    const handleGetSuggestions = async () => {
        setLoading(true);
        setSuggestions([]);
        try {
            // First, ask for location
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    // In a real app, you would pass the location to the AI action
                    console.log('Location captured:', position.coords);
                    toast({
                        title: 'Location Captured',
                        description: 'Analyzing your profile and location to find matches...',
                    });
                    const result = await runSmartMatchRecommendations();
                    setSuggestions(result.recommendedMatches);
                    if (result.recommendedMatches.length === 0) {
                        toast({
                            title: 'No specific recommendations found',
                            description: 'Try broadening your preferences or check back later.',
                        });
                    }
                },
                (error) => {
                    console.error('Geolocation error:', error);
                    toast({
                        variant: 'destructive',
                        title: 'Location Permission Denied',
                        description: 'Please enable location access to get personalized suggestions.',
                    });
                    setLoading(false);
                }
            );
        } catch (error) {
            console.error('AI suggestion error:', error);
            toast({
                variant: 'destructive',
                title: 'Error Getting Suggestions',
                description: 'Something went wrong. Please try again later.',
            });
        } finally {
            // Loading is set to false inside the geolocation callbacks
        }
    };


    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent>
            <DialogHeader>
            <DialogTitle>AI Smart Suggestions</DialogTitle>
            <DialogDescription>
                Let our AI analyze your profile, past games, and location to suggest the perfect matches for you.
            </DialogDescription>
            </DialogHeader>
            <div className="py-4">
                {loading && (
                    <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                        <Loader2 className="h-8 w-8 animate-spin" />
                        <p>Finding matches near you...</p>
                    </div>
                )}

                {!loading && suggestions.length === 0 && (
                    <div className="flex flex-col items-center justify-center text-center gap-4">
                         <div className="bg-primary/10 p-4 rounded-full">
                            <Wand2 className="h-8 w-8 text-primary" />
                        </div>
                        <p className="text-muted-foreground">Click the button below to get started.</p>
                        <Button onClick={handleGetSuggestions}>Get Suggestions</Button>
                    </div>
                )}
                
                {!loading && suggestions.length > 0 && (
                     <div className="space-y-4">
                        {suggestions.map((suggestion, index) => (
                            <div key={index} className="p-3 border rounded-md bg-secondary/50">
                                <h4 className="font-semibold">{suggestion.sport} in {suggestion.city}</h4>
                                <p className="text-sm text-muted-foreground mt-1">{suggestion.reason}</p>
                                <div className="mt-2">
                                    <h5 className="text-xs font-bold uppercase text-muted-foreground">Suggested Venues:</h5>
                                    <ul className="list-disc list-inside text-sm">
                                        {suggestion.suggestedVenues.map((venue: string) => <li key={venue}>{venue}</li>)}
                                    </ul>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

            </div>
        </DialogContent>
        </Dialog>
    );
}

