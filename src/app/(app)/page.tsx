
'use client';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-provider';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';

const LandingPage = ({ onFindMatchClick }: { onFindMatchClick: () => void }) => {
  return (
    <header id="hero" className="relative bg-background text-foreground min-h-screen flex items-center justify-center pt-20 pb-10">
      <div className="container mx-auto flex flex-col items-center justify-center px-4 py-12">
        <div className="text-center max-w-2xl">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold font-headline leading-tight mb-6 text-primary">
            Play Real. Match Real.
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground mb-8">
            Your ultimate AI-powered sports matchmaking and venue aggregation platform. Connect with players, grow your game, and optimize your facility.
          </p>
          <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Button
              onClick={onFindMatchClick}
              size="lg"
              className="bg-accent hover:bg-accent/90"
            >
              Find a Match
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={onFindMatchClick}
            >
              List Your Venue
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};


export default function AppRootPage() {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && user) {
            router.push('/dashboard');
        }
    }, [user, loading, router]);

    if (loading || user) {
        return null; // Or a loading spinner
    }

    return <LandingPage onFindMatchClick={() => router.push('/login')} />;
}
