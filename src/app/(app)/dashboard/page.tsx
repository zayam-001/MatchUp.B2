
'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle, Users, Loader2, Database } from 'lucide-react';
import SmartRecommendations from '@/components/smart-recommendations';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import Image from 'next/image';
import { seedDatabaseWithMatches } from '@/app/actions/ai-actions';
import { useToast } from '@/hooks/use-toast';

function SeedDatabaseCard() {
    const [loading, setLoading] = useState(false);
    const { toast } = useToast();

    const handleSeed = async () => {
        setLoading(true);
        try {
            const result = await seedDatabaseWithMatches();
            if (result.success) {
                toast({
                    title: "Database Seeded!",
                    description: result.message,
                });
            } else {
                 toast({
                    variant: "destructive",
                    title: "Seeding Failed",
                    description: result.message,
                });
            }
        } catch (error) {
             toast({
                variant: "destructive",
                title: "Error",
                description: "An unexpected error occurred during seeding.",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card className="bg-secondary">
            <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2"><Database/> Developer Tools</CardTitle>
                <CardDescription>
                    Your 'matches' collection seems empty. Click the button to populate your Firestore database with 30 dummy matches so you can test the app's features.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Button onClick={handleSeed} disabled={loading}>
                    {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : null}
                    Seed Database
                </Button>
            </CardContent>
        </Card>
    )
}

export default function DashboardPage() {

  // Placeholder data for the new sections
  const adBanners = [
    { 
      id: 1, 
      title: 'Grand Padel Tournament', 
      description: 'The biggest tournament of the year. Compete for glory and amazing prizes!', 
      imageUrl: 'https://i.ibb.co/B2dP9rWk/images-1.jpg', 
      imageHint: 'padel tournament',
      cta: 'Register Now'
    },
    { 
      id: 2, 
      title: '70% Off Padel Rackets', 
      description: 'Limited time offer! Gear up with top-quality rackets.', 
      imageUrl: 'https://i.ibb.co/m56RH95L/images.jpg', 
      imageHint: 'padel rackets sale',
      cta: 'Shop Now'
    },
    {
      id: 3,
      title: 'Book Prime Slots at Legends Arena',
      description: 'The best turf in the city. Book your prime time football slot before they are all gone!',
      imageUrl: 'https://i.ibb.co/B26Mbsqc/02-definizione-evento-f-to-orizzontale-soggetto-1.jpg',
      imageHint: 'football stadium night',
      cta: 'Book a Slot'
    }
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
                <Link href="/join-match">
                    <Users className="mr-2 h-5 w-5" />
                    Join Match
                </Link>
            </Button>
        </div>
      </div>

      <SeedDatabaseCard />
      
      <SmartRecommendations />

      {/* Ad Banners Section */}
      <Carousel
        opts={{
          align: "start",
          loop: true,
        }}
        className="w-full"
      >
        <CarouselContent>
          {adBanners.map((banner) => (
            <CarouselItem key={banner.id}>
              <div className="p-1">
                <Card className="overflow-hidden border-2 border-primary/20">
                  <div className="relative aspect-[24/9] w-full bg-black/10">
                    <Image 
                      src={banner.imageUrl} 
                      alt={banner.title} 
                      fill 
                      className="object-contain"
                      data-ai-hint={banner.imageHint}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-0 left-0 p-6 text-white">
                        <h3 className="text-3xl font-bold font-headline">{banner.title}</h3>
                        <p className="mt-2 max-w-lg">{banner.description}</p>
                         <Button className="mt-4" size="lg">{banner.cta}</Button>
                    </div>
                  </div>
                </Card>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="left-4" />
        <CarouselNext className="right-4" />
      </Carousel>
      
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
