
'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-provider';
import { signOut } from '@/lib/firebase';
import { MatchUpLogo } from '@/components/matchup-logo';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import {
  Menu,
  Home,
  Users,
  UserPlus,
  Wand2,
  Calendar,
  User,
  LogOut,
  Star,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { PendingReviewsModal } from './pending-reviews-modal';
import { SmartSuggestionsModal } from './smart-suggestions-modal';


const initialPendingReviews = [
    { matchId: '1', matchName: 'Padel at The Arena', sport: 'Padel', players: ['Ali Khan', 'Zain Ahmed'] },
    { matchId: '2', matchName: 'Cricket at United Sports', sport: 'Cricket', players: ['Sara Ahmed', 'Kamran Ali', 'Faisal Khan'] },
];

const NavLink = ({ href, children, onNavigate }: { href: string, children: React.ReactNode, onNavigate: () => void }) => {
    const pathname = usePathname();
    const isActive = pathname === href;

    return (
        <Link href={href} passHref>
            <Button
                variant={isActive ? 'secondary' : 'ghost'}
                className="w-full justify-start text-base"
                onClick={onNavigate}
            >
                {children}
            </Button>
        </Link>
    );
};

export function Header() {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isSheetOpen, setSheetOpen] = React.useState(false);
  const [isReviewsModalOpen, setReviewsModalOpen] = React.useState(false);
  const [isSuggestionsModalOpen, setSuggestionsModalOpen] = React.useState(false);
  
  const [pendingReviews, setPendingReviews] = React.useState(initialPendingReviews);
  
  const hasPendingReviews = pendingReviews.length > 0; 
  const pendingReviewCount = pendingReviews.length;

  const handleLogout = async () => {
    try {
      await signOut();
      toast({ title: 'Signed Out', description: 'You have been successfully signed out.' });
      router.push('/login');
    } catch (error) {
      toast({ variant: 'destructive', title: 'Sign Out Failed', description: 'An error occurred while signing out.' });
    }
  };

  const closeSheet = () => setSheetOpen(false);

  const handleDisabledAction = (e: React.MouseEvent) => {
    e.preventDefault();
    toast({
        variant: "destructive",
        title: "Action Disabled",
        description: "Please complete your pending reviews to create a new match.",
    });
  };
  
  const handleReviewsSubmitted = (submittedMatchId: string) => {
      setPendingReviews(prev => prev.filter(match => match.matchId !== submittedMatchId));
  };


  const menuItems = [
    { href: '/dashboard', label: 'Home', icon: <Home /> },
    { href: '/join-match', label: 'Join a Match', icon: <UserPlus /> },
    { href: '/find-team', label: 'Find a Team', icon: <Users /> },
    { href: '/my-matches', label: 'My Matches', icon: <Calendar /> },
  ];

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur-sm">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-4">
            <MatchUpLogo />
          </div>

          <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={() => setSuggestionsModalOpen(true)}>
                  <Wand2 className="h-5 w-5" />
                  <span className="sr-only">Get AI Suggestions</span>
              </Button>
              <Button variant="ghost" size="icon" className="relative" onClick={() => setReviewsModalOpen(true)}>
                  <Star className="h-5 w-5" />
                  {hasPendingReviews && pendingReviewCount > 0 && (
                      <span className="absolute top-0 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-xs text-destructive-foreground">{pendingReviewCount}</span>
                  )}
                  <span className="sr-only">Pending Reviews</span>
              </Button>
              <Link href="/create-match" passHref legacyBehavior>
                  <a onClick={hasPendingReviews ? handleDisabledAction : undefined}>
                    <Button className="rounded-full border-2" variant="outline" disabled={hasPendingReviews}>New Match</Button>
                  </a>
              </Link>

              <Sheet open={isSheetOpen} onOpenChange={setSheetOpen}>
                  <SheetTrigger asChild>
                      <Button variant="ghost" size="icon">
                          <Menu className="h-6 w-6" />
                          <span className="sr-only">Open menu</span>
                      </Button>
                  </SheetTrigger>
                  <SheetContent side="right" className="w-[300px] sm:w-[340px]">
                      <SheetHeader className="p-6">
                          <SheetTitle className="text-lg font-semibold">Menu</SheetTitle>
                      </SheetHeader>
                      <Separator />
                      <nav className="flex flex-col p-4 space-y-2">
                          {menuItems.map((item) => (
                              <NavLink key={item.href} href={item.href} onNavigate={closeSheet}>
                                  {item.icon}
                                  <span>{item.label}</span>
                              </NavLink>
                          ))}
                      </nav>

                      <div className="absolute bottom-0 left-0 right-0 p-4 border-t">
                          {user ? (
                              <>
                                  <div className="text-sm text-muted-foreground mb-2">Signed in as</div>
                                  <p className="font-semibold truncate mb-4">{user.email}</p>
                                  <NavLink href="/profile" onNavigate={closeSheet}>
                                      <User />
                                      <span>Profile</span>
                                  </NavLink>
                                  <Button
                                      variant='ghost'
                                      className="w-full justify-start text-base text-destructive hover:text-destructive"
                                      onClick={handleLogout}
                                  >
                                      <LogOut />
                                      <span>Sign Out</span>
                                  </Button>
                              </>
                          ) : (
                              <NavLink href="/login" onNavigate={closeSheet}>
                                  <LogOut className='rotate-180'/>
                                  <span>Sign In</span>
                              </NavLink>
                          )}
                      </div>
                  </SheetContent>
              </Sheet>
          </div>
        </div>
      </header>
      <PendingReviewsModal 
        isOpen={isReviewsModalOpen} 
        onClose={() => setReviewsModalOpen(false)}
        reviews={pendingReviews}
        onReviewsSubmitted={handleReviewsSubmitted}
      />
      <SmartSuggestionsModal isOpen={isSuggestionsModalOpen} onClose={() => setSuggestionsModalOpen(false)} />
    </>
  );
}
