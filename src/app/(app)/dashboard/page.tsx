
'use client';

import { useAuth } from '@/context/auth-provider';
import { UpcomingMatchesCard, LeaderboardSnapshotCard, NotificationsCard, ZenixCard } from '@/components/dashboard-cards';
import CompleteProfileCard from '@/components/complete-profile-card';

interface DashboardPageProps {
  onOpenSuggestions?: () => void;
}

export default function DashboardPage({ onOpenSuggestions }: DashboardPageProps) {
    const { user, userProfile } = useAuth();
    
    // Don't render dashboard content if profile is incomplete
    if (userProfile && !userProfile.profileComplete) {
        return <CompleteProfileCard />;
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                <h1 className="text-3xl font-bold font-headline">Welcome back, {userProfile?.displayName || user?.displayName || 'player'}!</h1>
                {userProfile?.city && (
                    <div className="text-sm text-muted-foreground whitespace-nowrap">{userProfile.city}</div>
                )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Main column */}
                <div className="md:col-span-2 space-y-6">
                    <NotificationsCard />
                    <UpcomingMatchesCard />
                </div>

                {/* Right column */}
                <div className="space-y-6">
                    <LeaderboardSnapshotCard />
                    <ZenixCard onOpenSuggestions={onOpenSuggestions} />
                </div>
            </div>
        </div>
    );
}
