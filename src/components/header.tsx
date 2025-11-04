
'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-provider';
import { auth, signOut } from '@/lib/firebase';
import { MatchUpLogo } from '@/components/matchup-logo';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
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
import { Badge } from './ui/badge';


const NavLink = ({ href, children, onNavigate, disabled, showBadge = false }: { href: string, children: React.ReactNode, onNavigate: () => void, disabled?: boolean, showBadge?: boolean }) => {
    const pathname = usePathname();
    const isActive = pathname === href;

    return (
        <Link href={disabled ? '#' : href} passHref legacyBehavior>
            <Button
                variant={isActive ? 'secondary' : 'ghost'}
                className="w-full justify-start text-base gap-2"
                onClick={onNavigate}
                disabled={disabled}
            >
                <div className="flex justify-between items-center w-full">
                    <div className="flex items-center gap-2">
                        {children}
                    </div>
                    {showBadge && <Badge variant="destructive" className="h-5 w-5 p-0 flex items-center justify-center">!</Badge>}
                </div>
            </Button>
        </Link>
    );
};

interface HeaderProps {
    onOpenZenix: () => void;
    onOpenSuggestions: () => void;
}

export function Header({ onOpenSuggestions }: HeaderProps) {
  const { user, userProfile } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isSheetOpen, setSheetOpen] = React.useState(false);
  const [isReviewsModalOpen, setReviewsModalOpen] = React.useState(false);
  
  const [pendingReviews, setPendingReviews] = React.useState<any[]>([]); // This will be populated from Firestore
  
  const hasPendingReviews = userProfile?.hasPendingReviews || pendingReviews.length > 0;
  const isProfileIncomplete = userProfile ? !userProfile.profileComplete : false;
  const pendingReviewCount = pendingReviews.length;

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast({ title: 'Signed Out', description: 'You have been successfully signed out.' });
      router.push('/login');
    } catch (error) {
      toast({ variant: 'destructive', title: 'Sign Out Failed', description: 'An error occurred while signing out.' });
    }
  };

  const closeSheet = () => setSheetOpen(false);

  const handleDisabledAction = (e: React.MouseEvent) => {
    if (hasPendingReviews) {
      e.preventDefault();
      toast({
          variant: "destructive",
          title: "Pending Reviews",
          description: "Please complete your pending reviews to create a new match.",
      });
      setReviewsModalOpen(true);
    }
  };
  
  const handleReviewsSubmitted = (submittedMatchId: string) => {
      setPendingReviews(prev => prev.filter(match => match.matchId !== submittedMatchId));
      // Here you would also update the user's profile in Firestore
  };


  const menuItems = [
    { href: '/dashboard', label: 'Dashboard', icon: <Home /> },
    { href: '/create-match', label: 'Find a Teammate', icon: <UserPlus />, disabled: hasPendingReviews },
    { href: '/join-match', label: 'Find a Team', icon: <Users /> },
    { href: '/my-matches', label: 'My Matches', icon: <Calendar /> },
  ];

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur-sm">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-4">
             <Link href="/dashboard"><MatchUpLogo /></Link>
          </div>

          <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={onOpenSuggestions}>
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
              <Link href="/create-match" onClick={handleDisabledAction}>
                  <Button className="rounded-full border-2" variant="outline" disabled={hasPendingReviews}>New Match</Button>
              </Link>

              <Sheet open={isSheetOpen} onOpenChange={setSheetOpen}>
                  <SheetTrigger asChild>
                      <Button variant="ghost" size="icon" className="relative">
                          {isProfileIncomplete && (
                            <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-destructive"></span>
                            </span>
                          )}
                          <Menu className="h-6 w-6" />
                          <span className="sr-only">Open menu</span>
                      </Button>
                  </SheetTrigger>
                  <SheetContent side="right" className="w-[300px] sm:w-[340px]">
                      <SheetHeader className="p-4 pb-0">
                          <SheetTitle className="text-lg font-semibold">Menu</SheetTitle>
                      </SheetHeader>
                      <nav className="flex flex-col p-4 space-y-1">
                          {menuItems.map((item) => (
                              <NavLink key={item.href} href={item.href} onNavigate={closeSheet} disabled={item.disabled}>
                                  {item.icon}
                                  <span>{item.label}</span>
                              </NavLink>
                          ))}
                      </nav>

                      <div className="absolute bottom-0 left-0 right-0 p-4 border-t">
                          {user ? (
                              <>
                                  <div className="text-sm text-muted-foreground mb-2 px-3">Signed in as</div>
                                  <p className="font-semibold truncate mb-4 px-3">{user.displayName || user.email}</p>
                                  <NavLink href="/profile" onNavigate={closeSheet} showBadge={isProfileIncomplete}>
                                      <User />
                                      <span>Profile</span>
                                  </NavLink>
                                  <Button
                                      variant='ghost'
                                      className="w-full justify-start text-base text-destructive hover:text-destructive gap-2"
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
    </>
  );
}
