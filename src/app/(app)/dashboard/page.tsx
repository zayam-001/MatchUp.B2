
'use client';

import { useAuth } from '@/context/auth-provider';
import { UpcomingMatchesCard, LeaderboardSnapshotCard, QuickActionsCard, ZenixSnapshotCard } from '@/components/dashboard-cards';

export default function DashboardPage() {
    const { user, userProfile } = useAuth();
    
    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                <h3 className="text-xl font-semibold">Welcome back, {user?.displayName || 'player'} — build your wellness through play</h3>
                <div className="small text-muted-foreground whitespace-nowrap">{userProfile?.city || 'Your City'} • 37,500+ hrs/mo</div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Main column */}
                <div className="md:col-span-2 space-y-6">
                    <UpcomingMatchesCard />
                    <QuickActionsCard />
                </div>

                {/* Right column */}
                <div className="space-y-6">
                    <LeaderboardSnapshotCard />
                    <ZenixSnapshotCard />
                </div>
            </div>
        </div>
    );
}
