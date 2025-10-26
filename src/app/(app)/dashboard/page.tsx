
'use client';

import { useAuth } from '@/context/auth-provider';
import { UpcomingMatchesCard, LeaderboardSnapshotCard, NotificationsCard, ZenixCard } from '@/components/dashboard-cards';
import CompleteProfileCard from '@/components/complete-profile-card';

interface DashboardPageProps {
  onOpenZenix?: () => void;
}

export default function DashboardPage({ onOpenZenix }: DashboardPageProps) {
    const { user, userProfile } = useAuth();
    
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
                <div className="md:col-span-2 space-y-6">
                    <NotificationsCard />
                    <UpcomingMatchesCard />
                </div>

                <div className="space-y-6">
                    <LeaderboardSnapshotCard />
                    <ZenixCard onOpenZenix={onOpenZenix} />
                </div>
            </div>
        </div>
    );
}
