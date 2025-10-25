
'use client';

import type { ReactNode } from 'react';
import { AuthProvider } from '@/context/auth-provider';
import { Header } from '@/components/header';

function AppContent({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 container mx-auto py-6 px-4 sm:px-6 lg:px-8">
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
