import ProductCard from '@/components/product-card';
import StoreCard from '@/components/store-card';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Input } from '@/components/ui/input';
import { stores, products } from '@/lib/ecommerce-data';
import type { Store } from '@/lib/types';
import { Search } from 'lucide-react';

// Simple ranking algorithm: score = rating * log10(reviews + 1)
// This gives weight to both high ratings and a significant number of reviews.
const getRankedStores = (stores: Store[]): Store[] => {
  return [...stores].sort((a, b) => {
    const scoreA = a.rating * Math.log10(a.reviewCount + 1);
    const scoreB = b.rating * Math.log10(b.reviewCount + 1);
    return scoreB - scoreA;
  });
};

export default function EcommercePage() {
  const rankedStores = getRankedStores(stores);

  return (
    <div className="space-y-12">
      <div>
        <h1 className="text-3xl font-bold font-headline">MatchUp Store</h1>
        <p className="text-muted-foreground">
          Gear up with our curated collection of sports equipment and trusted sellers.
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input placeholder="Search for products or stores..." className="pl-10" />
      </div>

      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-headline">Top Sellers</h2>
        <Carousel
          opts={{
            align: "start",
            loop: true,
          }}
          className="w-full"
        >
          <CarouselContent>
            {rankedStores.map((store) => (
              <CarouselItem key={store.id} className="basis-full sm:basis-1/2 lg:basis-1/3 xl:basis-1/4">
                <div className="p-1">
                  <StoreCard store={store} />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
      </div>

       <div className="space-y-6">
        <h2 className="text-2xl font-bold font-headline">Top Selling Products</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
}
