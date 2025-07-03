'use client';

import Image from 'next/image';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Star } from 'lucide-react';
import type { Store } from '@/lib/types';

interface StoreCardProps {
  store: Store;
}

const StarRating = ({ rating }: { rating: number }) => {
  const fullStars = Math.floor(rating);
  const halfStar = rating % 1 !== 0;
  const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);

  return (
    <div className="flex items-center gap-1">
      {[...Array(fullStars)].map((_, i) => (
        <Star key={`full-${i}`} className="h-5 w-5 text-yellow-400 fill-yellow-400" />
      ))}
      {/* Note: a real half-star implementation would use a different icon or clip-path */}
      {[...Array(emptyStars)].map((_, i) => (
        <Star key={`empty-${i}`} className="h-5 w-5 text-yellow-400" />
      ))}
    </div>
  );
};

export default function StoreCard({ store }: StoreCardProps) {
  return (
    <Card className="flex flex-col overflow-hidden group h-full">
      <div className="relative aspect-video w-full overflow-hidden">
        <Image
          src={store.imageUrl}
          alt={store.name}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          data-ai-hint={store.imageHint}
        />
      </div>
       <CardHeader>
        <CardTitle className="font-headline text-xl truncate" title={store.name}>{store.name}</CardTitle>
      </CardHeader>
      <CardContent className="p-6 pt-0 flex-grow">
        <div className="flex items-center gap-2">
            <StarRating rating={store.rating} />
            <span className="text-muted-foreground text-sm">
                ({store.reviewCount} reviews)
            </span>
        </div>
      </CardContent>
      <CardFooter className="p-6 pt-0">
        <Button variant="outline" className="w-full">
          Visit Store
        </Button>
      </CardFooter>
    </Card>
  );
}
