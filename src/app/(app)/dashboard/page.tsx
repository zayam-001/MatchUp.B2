'use client';

import { useAuth } from '@/context/auth-provider';

export default function DashboardPage() {
    const { user } = useAuth();
    
    return (
        <section id="dashboard" className="panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3>Welcome back, {user?.displayName || 'player'}!</h3>
                <div className="small muted">Your activity snapshot</div>
            </div>
            {/* Placeholder for future dashboard content */}
        </section>
    );
}
