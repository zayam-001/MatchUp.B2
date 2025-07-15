
'use client';

import { type ReactNode, useState, useEffect } from "react";
import { SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarFooter, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import { Home, User, Settings, Award, ClipboardList, ShoppingCart, Clapperboard } from "lucide-react";
import Link from "next/link";
import { MatchUpLogo } from "@/components/matchup-logo";
import { AuthProvider, useAuth } from "@/context/auth-provider";
import { SidebarUserProfile } from "@/components/sidebar-user-profile";
import { ProfileLock } from "@/components/profile-lock";
import { isProfileComplete } from "@/services/user-service";
import { FirebaseError } from "firebase/app";

function AppContent({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const [profileComplete, setProfileComplete] = useState(true);
  const [checkingProfile, setCheckingProfile] = useState(true);

  useEffect(() => {
    if (loading) {
      setCheckingProfile(true);
      return;
    }
    if (!user) {
      setProfileComplete(true); // No user, no lock
      setCheckingProfile(false);
      return;
    }

    const checkProfile = async () => {
      setCheckingProfile(true);
      try {
        const complete = await isProfileComplete(user.uid);
        setProfileComplete(complete);
      } catch (error) {
          // This is the critical fix. Handle the offline error gracefully.
          if (error instanceof FirebaseError && error.code === 'unavailable') {
            console.log("Could not check profile status: client is offline. Assuming profile is complete to avoid locking UI.");
            setProfileComplete(true); // Assume complete to prevent locking the UI unnecessarily
          } else {
            console.error("Error checking profile completeness in layout:", error);
            // In case of other errors, also default to not locking the UI.
            setProfileComplete(true);
          }
      } finally {
        setCheckingProfile(false);
      }
    };
    checkProfile();
  }, [user, loading]);

  const handleProfileUpdate = () => {
    setProfileComplete(true);
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen">
        <Sidebar>
          <SidebarHeader>
            <div className="mt-2 mb-4">
              <MatchUpLogo />
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <Link href="/dashboard">
                    <Home />
                    <span>Dashboard</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <Link href="/my-matches">
                    <ClipboardList />
                    <span>My Matches</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
               <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <Link href="/video-analysis">
                    <Clapperboard />
                    <span>Video Analysis</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <Link href="/ecommerce">
                    <ShoppingCart />
                    <span>Store</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <Link href="/leaderboard">
                    <Award />
                    <span>Leaderboard</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <Link href="/profile">
                    <User />
                    <span>Profile</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <Link href="#">
                    <Settings />
                    <span>Settings</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter>
            <SidebarUserProfile />
          </SidebarFooter>
        </Sidebar>
        <SidebarInset>
          <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6 py-4">
            <SidebarTrigger className="md:hidden" />
          </header>
          <div className="flex-1 p-4 sm:px-6 relative">
            <ProfileLock
              isLocked={!profileComplete && !checkingProfile}
              onProfileUpdate={handleProfileUpdate}
            />
            <div className={!profileComplete && !checkingProfile ? 'filter blur-sm pointer-events-none' : ''}>
              {children}
            </div>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}


export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <AppContent>
        {children}
      </AppContent>
    </AuthProvider>
  );
}
