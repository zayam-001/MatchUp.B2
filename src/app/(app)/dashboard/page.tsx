
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PlusCircle, Users } from 'lucide-react';
import SmartRecommendations from '@/components/smart-recommendations';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Image from 'next/image';

export default function DashboardPage() {

  // Placeholder data for the new sections
  const banners = [
    { id: 1, title: 'Grand Padel Tournament', description: 'Compete for glory! Registration ends soon.', imageUrl: 'https://placehold.co/800x300.png', imageHint: 'padel tournament' },
    { id: 2, title: '20% Off All Tennis Gear', description: 'Shop now from top sellers.', imageUrl: 'https://placehold.co/800x300.png', imageHint: 'tennis equipment' },
  ];
  const tournaments = [
    { id: 1, name: 'City Open Badminton Championship', date: 'October 15, 2024' },
    { id: 2, name: 'Futsal Super League', date: 'October 22, 2024' },
  ];
  const discountedSlots = [
    { id: 1, venue: 'The Arena', sport: 'Football', discount: '30% off', time: 'Today, 2-4 PM' },
    { id: 2, venue: 'Karachi Padel Club', sport: 'Padel', discount: '50% off', time: 'Tomorrow, 10-11 AM' },
    { id: 3, venue: 'Lahore Gymkhana', sport: 'Tennis', discount: '25% off', time: 'Today, 5-6 PM' },
  ];

  return (
    <div className="space-y-8">
       <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline">Dashboard</h1>
          <p className="text-muted-foreground">Your hub for all things sports.</p>
        </div>
        <div className="flex items-center gap-4">
            <Button asChild size="lg">
                <Link href="/create-match">
                    <PlusCircle className="mr-2 h-5 w-5" />
                    Create Match
                </Link>
            </Button>
            <Button asChild size="lg" className="bg-accent hover:bg-accent/90">
                <Link href="#">
                    <Users className="mr-2 h-5 w-5" />
                    Join Match
                </Link>
            </Button>
        </div>
      </div>
      
      <SmartRecommendations />

      {/* Banners Section */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold font-headline">What's New</h2>
        <div className="grid gap-6 md:grid-cols-2">
            {banners.map(banner => (
                <Card key={banner.id} className="overflow-hidden group">
                    <div className="relative aspect-[16/7] w-full">
                         <Image src={banner.imageUrl} alt={banner.title} layout="fill" objectFit="cover" data-ai-hint={banner.imageHint}/>
                    </div>
                    <CardHeader>
                        <CardTitle>{banner.title}</CardTitle>
                        <CardDescription>{banner.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button variant="outline">Learn More</Button>
                    </CardContent>
                </Card>
            ))}
        </div>
      </div>
      
      {/* Upcoming Tournaments Section */}
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Upcoming Tournaments</CardTitle>
          <CardDescription>Get ready to compete in these upcoming events.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {tournaments.map(t => (
              <div key={t.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary">
                <div>
                    <p className="font-semibold">{t.name}</p>
                    <p className="text-sm text-muted-foreground">{t.date}</p>
                </div>
                <Button variant="ghost">View Details</Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      
      {/* Discounted Slots Section */}
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Hot Deals: Discounted Slots</CardTitle>
          <CardDescription>Grab these limited-time offers before they're gone.</CardDescription>
        </CardHeader>
        <CardContent>
           <div className="grid gap-4 md:grid-cols-3">
            {discountedSlots.map(s => (
                <div key={s.id} className="border p-4 rounded-lg bg-background">
                    <p className="font-bold text-primary">{s.discount}</p>
                    <p className="font-semibold">{s.venue} ({s.sport})</p>
                    <p className="text-sm text-muted-foreground">{s.time}</p>
                    <Button size="sm" className="w-full mt-3">Book Now</Button>
                </div>
            ))}
           </div>
        </CardContent>
      </Card>

    </div>
  );
}
