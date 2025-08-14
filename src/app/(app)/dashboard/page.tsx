
'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { PlusCircle, Users, Loader2, Database, Wand2, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { runSmartMatchRecommendations } from '@/app/actions/ai-actions';
import { Badge } from '@/components/ui/badge';

type RecommendedMatch = {
  sport: string;
  city: string;
  skillLevel: string;
  reason: string;
  suggestedVenues: string[];
}

export default function DashboardPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [recommendations, setRecommendations] = useState<RecommendedMatch[]>([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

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

  const handleGetRecommendations = async () => {
    setLoadingRecommendations(true);
    setRecommendations([]);
    try {
      const result = await runSmartMatchRecommendations();
      setRecommendations(result.recommendedMatches || []);
      setIsDialogOpen(true);
    } catch (error) {
      console.error("Failed to get recommendations:", error);
      toast({
        variant: "destructive",
        title: "Oh no! Something went wrong.",
        description: "Could not get AI recommendations. Please try again.",
      });
    } finally {
      setLoadingRecommendations(false);
    }
  };

  const handleExploreVenues = (sport: string, city: string) => {
    const params = new URLSearchParams();
    params.append('sport', sport);
    params.append('city', city);
    // Add other default or placeholder values needed by select-venue and subsequent pages
    params.append('date', new Date().toISOString());
    params.append('time', '18:00');
    params.append('duration', '90');
    params.append('matchType', 'public');
    params.append('pmsEnabled', 'false');

    setIsDialogOpen(false);
    router.push(`/create-match/select-venue?${params.toString()}`);
  }

  return (
    <div className="space-y-8">
       <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-headline">Dashboard</h1>
          <p className="text-muted-foreground">Your hub for all things sports.</p>
        </div>
        <div className="flex items-center gap-2 sm:gap-4">
            <Button asChild size="lg" className="flex-1 sm:flex-initial">
                <Link href="/create-match">
                    <PlusCircle className="mr-2 h-5 w-5" />
                    Create Match
                </Link>
            </Button>
            <Button asChild size="lg" className="bg-accent hover:bg-accent/90 flex-1 sm:flex-initial">
                <Link href="/join-match">
                    <Users className="mr-2 h-5 w-5" />
                    Join Match
                </Link>
            </Button>
        </div>
      </div>
      
      <Card className="bg-card">
        <CardHeader>
          <div className="flex items-center gap-4">
              <div className="bg-accent/20 p-3 rounded-full">
                  <Wand2 className="h-6 w-6 text-accent" />
              </div>
              <div>
                  <CardTitle className="font-headline">Smart Recommendations</CardTitle>
                  <CardDescription>Let our AI find the perfect matches for you.</CardDescription>
              </div>
          </div>
        </CardHeader>
        <CardContent>
          <Button onClick={handleGetRecommendations} disabled={loadingRecommendations} className="bg-accent hover:bg-accent/90">
          {loadingRecommendations ? (
              <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Analyzing...
              </>
          ) : (
              "Get AI Recommendations"
          )}
          </Button>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-4xl">
              <DialogHeader>
                  <DialogTitle className="font-headline text-2xl">Here are your top picks!</DialogTitle>
                  <DialogDescription>Based on your activity, we think you'll enjoy these matches.</DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 py-4 max-h-[60vh] overflow-y-auto">
                  {recommendations.map((rec, index) => (
                      <Card key={index} className="p-4 bg-background flex flex-col">
                          <div className="flex-grow">
                            <h4 className="font-bold">{rec.sport} in {rec.city}</h4>
                            <Badge variant="secondary" className="mt-2">{rec.skillLevel}</Badge>
                            <p className="text-sm text-muted-foreground mt-3">{rec.reason}</p>
                            <div className="mt-4">
                              <p className="text-xs font-semibold text-muted-foreground uppercase">Top Venues</p>
                              <ul className="list-disc list-inside text-sm mt-1">
                                {rec.suggestedVenues.map((venue, vIndex) => (
                                  <li key={vIndex}>{venue}</li>
                                ))}
                              </ul>
                            </div>
                          </div>
                          <Button 
                            className="w-full mt-4 bg-primary/90 hover:bg-primary"
                            onClick={() => handleExploreVenues(rec.sport, rec.city)}
                          >
                            Explore Venues <ArrowRight className="ml-2 h-4 w-4" />
                          </Button>
                      </Card>
                  ))}
              </div>
              <DialogFooter>
                  <DialogClose asChild>
                      <Button type="button" variant="secondary">Close</Button>
                  </DialogClose>
              </DialogFooter>
          </DialogContent>
      </Dialog>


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
                  <div className="relative aspect-[16/9] sm:aspect-[24/9] w-full bg-black/10">
                    <Image 
                      src={banner.imageUrl} 
                      alt={banner.title} 
                      fill 
                      className="object-cover"
                      data-ai-hint={banner.imageHint}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                    <div className="absolute bottom-0 left-0 p-4 md:p-6 text-white">
                        <h3 className="text-xl sm:text-3xl font-bold font-headline">{banner.title}</h3>
                        <p className="mt-1 sm:mt-2 max-w-lg text-xs sm:text-base">{banner.description}</p>
                         <Button className="mt-2 sm:mt-4" size="sm" sm-size="lg">{banner.cta}</Button>
                    </div>
                  </div>
                </Card>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="left-2 sm:left-4" />
        <CarouselNext className="right-2 sm:right-4" />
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
              <div key={t.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 rounded-lg bg-secondary gap-2">
                <div>
                    <p className="font-semibold">{t.name}</p>
                    <p className="text-sm text-muted-foreground">{t.date}</p>
                </div>
                <Button variant="ghost" size="sm" className="self-end sm:self-center">View Details</Button>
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
           <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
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
