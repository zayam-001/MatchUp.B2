import ProductCard from '@/components/product-card';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

const placeholderProducts = [
  {
    id: 'prod_1',
    name: 'Pro Padel Racket',
    price: 15000,
    imageUrl: 'https://placehold.co/400x400.png',
    imageHint: 'padel racket',
  },
  {
    id: 'prod_2',
    name: 'Featherlight Badminton Shuttlecocks (Tube of 12)',
    price: 2500,
    imageUrl: 'https://placehold.co/400x400.png',
    imageHint: 'badminton shuttlecock',
  },
  {
    id: 'prod_3',
    name: 'MatchUp Dry-Fit T-Shirt',
    price: 3500,
    imageUrl: 'https://placehold.co/400x400.png',
    imageHint: 'sports t-shirt',
  },
  {
    id: 'prod_4',
    name: 'Professional Table Tennis Bat',
    price: 7000,
    imageUrl: 'https://placehold.co/400x400.png',
    imageHint: 'table tennis paddle',
  },
  {
    id: 'prod_5',
    name: 'Durable Pickleball Set',
    price: 8000,
    imageUrl: 'https://placehold.co/400x400.png',
    imageHint: 'pickleball paddle',
  },
  {
    id: 'prod_6',
    name: 'All-Weather Football',
    price: 4500,
    imageUrl: 'https://placehold.co/400x400.png',
    imageHint: 'football ball',
  },
];

export default function EcommercePage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">MatchUp Store</h1>
        <p className="text-muted-foreground">
          Gear up with our curated collection of sports equipment.
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input placeholder="Search for products..." className="pl-10" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {placeholderProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
