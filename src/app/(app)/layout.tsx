
'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MatchUpLogo } from '@/components/matchup-logo';
import { AuthProvider, useAuth } from '@/context/auth-provider';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Wand2 } from 'lucide-react';

function AppContent({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, userProfile } = useAuth();
  
  const navItems = [
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/find-teammate', label: 'Find a Teammate' },
    { href: '/find-team', label: 'Find a Team' },
    { href: '/my-matches', label: 'My Matches' },
  ];

  const fallbackLetter = user?.displayName?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || 'U';

  return (
    <div className="frame">
      <aside className="sidebar">
        <div className="brand">
          <MatchUpLogo />
        </div>
        <nav className="nav">
            {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn("nav-button", pathname === item.href && "active")}
                >
                  {item.label}
                </Link>
            ))}
             <button className="nav-button">ZENIX Assistant</button>
        </nav>
        <hr style={{ margin: '16px 0', border: 'none', borderTop: '1px solid var(--border)' }} />
        {user && (
            <>
                <div className="small muted">Signed in as</div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginTop: '10px' }}>
                    <Avatar className="h-10 w-10 rounded-lg">
                        <AvatarImage src={user.photoURL || ''} />
                        <AvatarFallback className="rounded-lg">{fallbackLetter}</AvatarFallback>
                    </Avatar>
                    <div>
                        <strong id="userName">{user.displayName || 'New User'}</strong>
                        <div className="muted small" id="userRole">{userProfile?.skillLevel || 'Player'}</div>
                    </div>
                </div>
            </>
        )}
      </aside>

      <main className="main">
        <div className="topbar">
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <button className="ai-btn" id="aiSuggestBtn">Get AI Suggestions</button>
            <div className="muted small">• Smart suggestions use your location & profile</div>
          </div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <Button variant="ghost" className="btn ghost">Pending Reviews</Button>
            <Link href="/create-match" passHref>
                <Button className="btn primary">New Match</Button>
            </Link>
          </div>
        </div>
        {children}
      </main>
    </div>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <AppContent>{children}</AppContent>
    </AuthProvider>
  );
}
