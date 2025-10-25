
'use client';

import type { ReactNode } from 'react';
import { AuthProvider } from '@/context/auth-provider';
import { Header } from '@/components/header';
import { ZenixChatModal } from '@/components/zenix-chat-modal';
import React from 'react';
import { SmartSuggestionsModal } from '@/components/smart-suggestions-modal';

function AppContent({ children }: { children: ReactNode }) {
  const [isZenixModalOpen, setZenixModalOpen] = React.useState(false);
  const [isSuggestionsModalOpen, setSuggestionsModalOpen] = React.useState(false);

  // Clone the child element (the page) and inject the onOpenZenix prop
  const childrenWithProps = React.Children.map(children, child => {
    if (React.isValidElement(child)) {
      return React.cloneElement(child as React.ReactElement<any>, { 
        onOpenZenix: () => setZenixModalOpen(true) 
      });
    }
    return child;
  });

  return (
    <div className="flex flex-col min-h-screen">
        <Header 
          onOpenZenix={() => setZenixModalOpen(true)}
          onOpenSuggestions={() => setSuggestionsModalOpen(true)}
        />
        <main className="flex-1 container mx-auto py-6 px-4 sm:px-6 lg:px-8">
            {childrenWithProps}
        </main>
        <ZenixChatModal isOpen={isZenixModalOpen} onClose={() => setZenixModalOpen(false)} />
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
