
'use client';

import { useAuth } from '@/context/auth-provider';
import { UpcomingMatchesCard, LeaderboardSnapshotCard, QuickActionsCard, SmartSuggestionsCard, PendingReviewsCard } from '@/components/dashboard-cards';

export default function DashboardPage() {
    const { user, userProfile } = useAuth();
    
    // Placeholder for pending reviews logic
    const hasPendingReviews = true; 

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                <h1 className="text-3xl font-bold font-headline">Welcome back, {user?.displayName || 'player'}!</h1>
                {userProfile?.city && (
                    <div className="text-sm text-muted-foreground whitespace-nowrap">{userProfile.city}</div>
                )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Main column */}
                <div className="md:col-span-2 space-y-6">
                    {hasPendingReviews && <PendingReviewsCard />}
                    <UpcomingMatchesCard />
                    <QuickActionsCard hasPendingReviews={hasPendingReviews} />
                </div>

                {/* Right column */}
                <div className="space-y-6">
                    <SmartSuggestionsCard />
                    <LeaderboardSnapshotCard />
                </div>
            </div>
        </div>
    );
}
