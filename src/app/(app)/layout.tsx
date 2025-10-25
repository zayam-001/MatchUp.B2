
'use client';

import type { ReactNode } from 'react';
import { AuthProvider } from '@/context/auth-provider';
import { Header } from '@/components/header';
import { SmartSuggestionsModal } from '@/components/smart-suggestions-modal';
import React from 'react';

function AppContent({ children }: { children: ReactNode }) {
  const [isSuggestionsModalOpen, setSuggestionsModalOpen] = React.useState(false);

  return (
    <div className="flex flex-col min-h-screen">
        <Header onOpenSuggestions={() => setSuggestionsModalOpen(true)} />
        <main className="flex-1 container mx-auto py-6 px-4 sm:px-6 lg:px-8">
            {React.cloneElement(children as React.ReactElement, { onOpenSuggestions: () => setSuggestionsModalOpen(true) })}
        </main>
        <SmartSuggestionsModal isOpen={isSuggestionsModalOpen} onClose={() => setSuggestionsModalOpen(false)} />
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
