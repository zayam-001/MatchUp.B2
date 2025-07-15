
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CompleteProfileModal } from '@/components/complete-profile-modal';
import { UserCheck } from 'lucide-react';

interface ProfileLockProps {
  isLocked: boolean;
  onProfileUpdate: () => void;
}

export function ProfileLock({ isLocked, onProfileUpdate }: ProfileLockProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (!isLocked) {
    return null;
  }

  return (
    <>
      <div className="absolute inset-0 bg-background/90 backdrop-blur-sm flex flex-col items-center justify-center z-20 rounded-lg p-4 text-center">
        <div className="bg-primary/10 p-4 rounded-full mb-4">
            <UserCheck className="h-8 w-8 text-primary" />
        </div>
        <h3 className="text-xl font-bold font-headline mb-2">Complete Your Profile to Continue</h3>
        <p className="text-muted-foreground mb-6 max-w-sm">
            Please provide a few more details so we can find the best matches for you.
        </p>
        <Button onClick={() => setIsModalOpen(true)}>Complete Profile</Button>
      </div>
      <CompleteProfileModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onProfileUpdate={() => {
            setIsModalOpen(false);
            onProfileUpdate();
        }}
      />
    </>
  );
}
