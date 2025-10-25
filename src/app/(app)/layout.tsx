
'use client';

import type { ReactNode } from 'react';
import { AuthProvider } from '@/context/auth-provider';
import { Header } from '@/components/header';
import { ZenixChatModal } from '@/components/zenix-chat-modal';
import React from 'react';

function AppContent({ children }: { children: ReactNode }) {
  const [isZenixModalOpen, setZenixModalOpen] = React.useState(false);

  return (
    <div className="flex flex-col min-h-screen">
        <Header onOpenZenix={() => setZenixModalOpen(true)} />
        <main className="flex-1 container mx-auto py-6 px-4 sm:px-6 lg:px-8">
            {React.cloneElement(children as React.ReactElement, { onOpenZenix: () => setZenixModalOpen(true) })}
        </main>
        <ZenixChatModal isOpen={isZenixModalOpen} onClose={() => setZenixModalOpen(false)} />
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
