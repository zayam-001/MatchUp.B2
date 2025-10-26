
'use client';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-provider';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { MatchUpLogo } from '@/components/matchup-logo';
import { ArrowRight } from 'lucide-react';
import { Loader2 } from 'lucide-react';

const LandingPage = ({ onFindMatchClick }: { onFindMatchClick: () => void }) => {
  const howItWorksSteps = [
    {
      step: 1,
      title: 'Create or Join',
      description: 'Post a match to find teammates or join an existing one.'
    },
    {
      step: 2,
      title: 'Play Together',
      description: 'Meet skilled players and enjoy the game.'
    },
    {
      step: 3,
      title: 'Rate & Review',
      description: 'Build your reputation through community feedback.'
    }
  ];
  
  return (
    <div className="dark bg-background text-foreground min-h-screen flex flex-col">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center">
            <MatchUpLogo />
        </div>
      </header>
      <main className="flex-1">
        <section className="w-full py-12 md:py-20 lg:py-24">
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
                <Button size="lg" onClick={onFindMatchClick} className="bg-gradient-to-r from-primary to-accent text-primary-foreground rounded-full hover:from-primary/90 hover:to-accent/90 group">
                  Get Started <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="w-full pb-12 md:pb-24 lg:pb-32">
          <div className="container px-4 md:px-6">
            <div className="mx-auto max-w-3xl">
              <div className="bg-card/50 backdrop-blur-sm border border-border/50 rounded-xl p-8 md:p-12">
                <h2 className="text-2xl font-bold font-headline mb-8 text-center sm:text-left">How It Works</h2>
                <div className="space-y-8">
                  {howItWorksSteps.map(({ step, title, description }) => (
                    <div key={step} className="flex items-start gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-lg">
                        {step}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold font-headline">{title}</h3>
                        <p className="text-muted-foreground">{description}</p>
                      </div>
                    </div>
                  ))}
                </div>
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

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-10 w-10 animate-spin" />
            </div>
        );
    }

    if (user) {
        // Still loading dashboard, show spinner
         return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-10 w-10 animate-spin" />
            </div>
        );
    }

    return <LandingPage onFindMatchClick={() => router.push('/login')} />;
}
