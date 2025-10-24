
'use client';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-provider';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { MatchUpLogo } from '@/components/matchup-logo';
import { ArrowRight } from 'lucide-react';

const LandingPage = ({ onFindMatchClick }: { onFindMatchClick: () => void }) => {
  return (
    <div className="dark bg-background text-foreground min-h-screen flex flex-col">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center">
            <MatchUpLogo />
        </div>
      </header>
      <main className="flex-1">
        <section className="w-full py-20 md:py-32 lg:py-40 xl:py-48">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center space-y-4 text-center">
              <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl/none font-headline">
                  Connect. Compete. Conquer.
                </h1>
                <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl">
                  MatchUp is your ultimate platform for finding sports matches, joining teams, and tracking your progress. Find your game.
                </p>
              </div>
              <div className="space-x-4">
                <Button size="lg" onClick={onFindMatchClick}>
                  Get Started <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};


export default function HomePage() {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && user) {
            router.push('/dashboard');
        }
    }, [user, loading, router]);

    if (loading || user) {
        // You can return a loading spinner here if you want
        return null;
    }

    return <LandingPage onFindMatchClick={() => router.push('/login')} />;
}
