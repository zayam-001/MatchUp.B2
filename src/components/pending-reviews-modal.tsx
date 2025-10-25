
'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from './ui/button';

interface PendingReviewsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Placeholder data
const pendingReviews = [
    { matchId: '1', matchName: 'Padel at The Arena', players: ['Ali Khan', 'Zain Ahmed'] },
    { matchId: '2', matchName: 'Cricket at United Sports', players: ['Sara Ahmed', 'Kamran Ali', 'Faisal Khan'] },
];

export function PendingReviewsModal({ isOpen, onClose }: PendingReviewsModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Pending Reviews</DialogTitle>
          <DialogDescription>
            Rate players from your recent matches to help build a better community.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
            {pendingReviews.map(review => (
                <div key={review.matchId} className="p-3 border rounded-md">
                    <h4 className="font-semibold">{review.matchName}</h4>
                    <p className="text-sm text-muted-foreground">Players: {review.players.join(', ')}</p>
                    <Button size="sm" className="mt-2">Review Match</Button>
                </div>
            ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
