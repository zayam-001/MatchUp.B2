import type { Store, Product } from './types';

export const stores: Store[] = [
  {
    id: 'store_1',
    name: 'Sports World PK',
    imageUrl: 'https://placehold.co/600x400.png',
    imageHint: 'sports store',
    rating: 4.8,
    reviewCount: 215,
  },
  {
    id: 'store_2',
    name: 'Racket Pro',
    imageUrl: 'https://placehold.co/600x400.png',
    imageHint: 'racket sports',
    rating: 4.9,
    reviewCount: 150,
  },
  {
    id: 'store_3',
    name: 'The Athlete\'s Corner',
    imageUrl: 'https://placehold.co/600x400.png',
    imageHint: 'sports apparel',
    rating: 4.6,
    reviewCount: 320,
  },
  {
    id: 'store_4',
    name: 'Padel Hub',
    imageUrl: 'https://placehold.co/600x400.png',
    imageHint: 'padel equipment',
    rating: 5.0,
    reviewCount: 88,
  },
   {
    id: 'store_5',
    name: 'Pitch Perfect',
    imageUrl: 'https://placehold.co/600x400.png',
    imageHint: 'football gear',
    rating: 4.5,
    reviewCount: 190,
  },
];

export const products: Product[] = [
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
   {
    id: 'prod_7',
    name: 'Pro Cricket Bat',
    price: 12000,
    imageUrl: 'https://placehold.co/400x400.png',
    imageHint: 'cricket bat',
  },
   {
    id: 'prod_8',
    name: 'Tournament Snooker Cue',
    price: 9500,
    imageUrl: 'https://placehold.co/400x400.png',
    imageHint: 'snooker cue',
  },
];
