
'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from './ui/button';
import { Star, ArrowLeft } from 'lucide-react';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Badge } from './ui/badge';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import type { Review, UserProfile } from '@/lib/types';


interface PendingReview {
    matchId: string;
    matchName: string;
    sport: string;
    players: UserProfile[]; // Now expecting full user objects
};

interface PendingReviewsModalProps {
  isOpen: boolean;
  onClose: () => void;
  reviews: PendingReview[];
  onReviewsSubmitted: (matchId: string) => void;
}


const sportSkillTags: Record<string, string[]> = {
    'Padel': ['Forehand', 'Backhand', 'Serve', 'Volley', 'Teamwork'],
    'Cricket': ['Batting', 'Bowling', 'Fielding', 'Wicketkeeping', 'Strategy'],
    'Default': ['Good Attitude', 'Punctual', 'Team Player', 'Skilled'],
};

export function PendingReviewsModal({ isOpen, onClose, reviews, onReviewsSubmitted }: PendingReviewsModalProps) {
  const [selectedMatch, setSelectedMatch] = useState<PendingReview | null>(null);
  const [ratings, setRatings] = useState<Record<string, { rating: number; tags: string[] }>>({});
  const { toast } = useToast();
  
  useEffect(() => {
    if (!isOpen || reviews.length === 0) {
      setSelectedMatch(null);
    }
  }, [isOpen, reviews]);


  const handleReviewMatchClick = (match: PendingReview) => {
    setSelectedMatch(match);
    const initialRatings: Record<string, { rating: number; tags: string[] }> = {};
    match.players.forEach(player => {
        initialRatings[player.id] = { rating: 0, tags: [] };
    });
    setRatings(initialRatings);
  };

  const handleBackToList = () => {
    setSelectedMatch(null);
  };
  
  const handleRating = (playerId: string, rating: number) => {
    setRatings(prev => ({ ...prev, [playerId]: { ...prev[playerId], rating } }));
  };

  const handleTagToggle = (playerId: string, tag: string) => {
    setRatings(prev => {
        const currentTags = prev[playerId]?.tags || [];
        const newTags = currentTags.includes(tag) 
            ? currentTags.filter(t => t !== tag) 
            : [...currentTags, tag];
        return { ...prev, [playerId]: { ...prev[playerId], tags: newTags } };
    });
  };

  const handleSubmitReviews = () => {
    if (!selectedMatch) return;
    
    // In a real app, this is where you would send the `ratings` object to your backend.
    console.log('Submitting reviews:', { matchId: selectedMatch.matchId, ratings });

    toast({
        title: "Reviews Submitted!",
        description: `Your feedback for the ${selectedMatch.matchName} match has been recorded.`,
    });

    onReviewsSubmitted(selectedMatch.matchId);
    handleBackToList();

    if (reviews.length === 1) {
        onClose();
    }
  };

  const handleModalClose = () => {
    handleBackToList();
    onClose();
  }

  const renderMatchList = () => (
    <>
        <DialogHeader>
          <DialogTitle>Pending Reviews</DialogTitle>
          <DialogDescription>
            Rate players from your recent matches to build a better community.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4 min-h-[150px]">
            {reviews.length > 0 ? reviews.map(review => (
                <div key={review.matchId} className="p-3 border rounded-md">
                    <h4 className="font-semibold">{review.matchName}</h4>
                    <p className="text-sm text-muted-foreground">Players: {review.players.map(p => p.displayName).join(', ')}</p>
                    <Button size="sm" className="mt-2" onClick={() => handleReviewMatchClick(review)}>Review Match</Button>
                </div>
            )) : (
                <div className="text-center text-muted-foreground py-10">
                    <h3 className="font-semibold">All caught up!</h3>
                    <p>You have no pending reviews.</p>
                </div>
            )}
        </div>
    </>
  );

  const renderPlayerReview = () => {
    if (!selectedMatch) return null;
    
    const tags = sportSkillTags[selectedMatch.sport] || sportSkillTags['Default'];

    return (
        <>
            <DialogHeader>
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleBackToList}>
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                     <div>
                        <DialogTitle>Review: {selectedMatch.matchName}</DialogTitle>
                        <DialogDescription>Rate each player you played with.</DialogDescription>
                    </div>
                </div>
            </DialogHeader>
            <div className="space-y-6 py-4">
                {selectedMatch.players.map(player => (
                    <div key={player.id} className="space-y-3">
                        <div className="flex items-center gap-3">
                            <Avatar>
                                <AvatarFallback>{player.displayName?.charAt(0).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <h4 className="font-semibold">{player.displayName}</h4>
                        </div>
                        <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map(star => (
                                <Star
                                    key={star}
                                    className={cn(
                                        "h-6 w-6 cursor-pointer transition-colors",
                                        (ratings[player.id]?.rating || 0) >= star ? "text-yellow-400 fill-yellow-400" : "text-muted-foreground/50"
                                    )}
                                    onClick={() => handleRating(player.id, star)}
                                />
                            ))}
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {tags.map(tag => (
                                <Badge
                                    key={tag}
                                    variant={ratings[player.id]?.tags.includes(tag) ? 'default' : 'secondary'}
                                    className="cursor-pointer"
                                    onClick={() => handleTagToggle(player.id, tag)}
                                >
                                    {tag}
                                </Badge>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
             <div className="flex justify-end">
                <Button onClick={handleSubmitReviews}>Submit Reviews</Button>
            </div>
        </>
    );
  };


  return (
    <Dialog open={isOpen} onOpenChange={handleModalClose}>
      <DialogContent>
        {selectedMatch ? renderPlayerReview() : renderMatchList()}
      </DialogContent>
    </Dialog>
  );
}
