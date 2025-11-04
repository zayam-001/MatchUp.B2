
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-provider';
import { saveUserProfile, isProfileComplete } from '@/services/user-service';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, AlertTriangle } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, writeBatch, doc } from 'firebase/firestore';

import { StepUserInfo } from '@/components/onboarding/step-user-info';
import { StepSelectSports } from '@/components/onboarding/step-select-sports';
import { StepSportDetails } from '@/components/onboarding/step-sport-details';
import { StepOverallSkill } from '@/components/onboarding/step-overall-skill';
import type { SportDetail } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

export default function OnboardingPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    displayName: '',
    gender: '',
    city: '',
    homeClubName: '',
    homeClubLocation: '',
    selectedSportsNames: [] as string[],
    sportsDetails: [] as Partial<SportDetail>[],
    overallSkillLevel: 'Beginner',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Redirect if user is not logged in or profile is already complete
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
    if (!authLoading && user) {
        isProfileComplete(user.uid).then(complete => {
            if(complete) {
                router.push('/dashboard');
            }
        });
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user && !formData.displayName) {
      setFormData(prev => ({ ...prev, displayName: user.displayName || '' }));
    }
  }, [user, formData.displayName]);
  
  // Calculate total steps dynamically
  const totalDynamicSteps = formData.selectedSportsNames.length > 0 ? formData.selectedSportsNames.length : 0;
  const totalSteps = 2 + totalDynamicSteps + 1;

  const currentSportIndex = currentStep - 3;
  const currentSportForDetail = formData.selectedSportsNames[currentSportIndex];

  const handleNext = () => {
    setError('');
    // Validation
    if (currentStep === 1) {
        if (!formData.displayName || !formData.gender || !formData.city || !formData.homeClubName || !formData.homeClubLocation) {
            setError('Please fill out all the required fields.');
            return;
        }
        if (!formData.homeClubLocation.toLowerCase().includes(formData.city.toLowerCase())) {
            setError(`The home club location must be in the selected city (${formData.city}). Please enter a valid location.`);
            return;
        }
    }
    if (currentStep === 2 && formData.selectedSportsNames.length === 0) {
      setError('Please select at least one sport.');
      return;
    }
    if (currentStep === 2 && formData.selectedSportsNames.length > 0) {
       // Initialize sportsDetails array
       const initialSportsDetails = formData.selectedSportsNames.map(sportName => {
        const existingDetail = formData.sportsDetails.find(s => s.sportName === sportName);
        return existingDetail || { sportName: sportName, proficiencyLevel: 'Beginner', experience: 0, skillTags: [] };
      });
      setFormData(prev => ({ ...prev, sportsDetails: initialSportsDetails }));
    }
    setCurrentStep(prev => prev + 1);
  };

  const handleBack = () => {
    setError('');
    setCurrentStep(prev => prev - 1);
  };

  const updateFormData = (data: Partial<typeof formData>) => {
    setFormData(prev => ({ ...prev, ...data }));
  };

  const updateSportDetail = (sportName: string, field: string, value: any) => {
    setFormData(prev => {
      const updatedSportsDetails = prev.sportsDetails.map(sport =>
        sport.sportName === sportName ? { ...sport, [field]: value } : sport
      );
      return { ...prev, sportsDetails: updatedSportsDetails };
    });
  };

  const handleSubmit = async () => {
    setError('');
    setLoading(true);
    if (!user) {
        setError('You are not logged in.');
        setLoading(false);
        return;
    }

    try {
        // 1. Save the main user profile with all the data
        const profileData = {
            displayName: formData.displayName,
            email: user.email,
            gender: formData.gender,
            city: formData.city,
            homeClubName: formData.homeClubName,
            homeClubLocation: formData.homeClubLocation,
            overallSkillLevel: formData.overallSkillLevel,
            profileComplete: true,
        };
        
        const profileResult = await saveUserProfile(user.uid, profileData);

        if (!profileResult.success) {
            // The error could be a real issue or just an offline notification
            if (profileResult.isOffline) {
                // If offline, we can proceed optimistically with batching.
                console.warn("Continuing offline to batch sport details.");
            } else {
                 // If it's a real error, throw it.
                throw profileResult.error || new Error('Failed to save main profile.');
            }
        }

        // 2. Use a batch write to save all sport details atomically
        const batch = writeBatch(db);
        formData.sportsDetails.forEach(sportDetail => {
            const sportDocRef = doc(collection(db, 'sportDetails')); // Creates a new doc with a unique ID
            const detailData = {
                ...sportDetail,
                userId: user.uid,
            };
            batch.set(sportDocRef, detailData);
        });

        // Commit the batch
        await batch.commit();
        
        toast({
            title: profileResult.isOffline ? 'Profile Queued' : 'Profile Complete!',
            description: profileResult.isOffline 
                ? 'Your onboarding details will be saved when you reconnect.'
                : 'Welcome to MatchUp! Redirecting you now...'
        });
        
        // This push will now happen reliably after all data is saved (or queued)
        router.push('/dashboard');

    } catch (e) {
        console.error("Onboarding submission failed:", e);
        const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
        setError(`There was an error saving your profile. Please try again. (${errorMessage})`);
    } finally {
        setLoading(false);
    }
  };

  if (authLoading || !user) {
      return (
        <div className="flex min-h-screen items-center justify-center">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      )
  }

  const progressValue = (currentStep / totalSteps) * 100;
  const secondaryProgressValue = ((currentStep + 1) / totalSteps) * 100;


  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Complete Your Profile</CardTitle>
          <CardDescription>Let's get you set up to find your next match.</CardDescription>
          <Progress value={progressValue} secondaryValue={secondaryProgressValue} className="mt-4 h-2" />
        </CardHeader>
        <CardContent>
          {error && (
             <Alert variant="destructive" className="mb-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {currentStep === 1 && (
            <StepUserInfo formData={formData} onUpdate={updateFormData} />
          )}

          {currentStep === 2 && (
            <StepSelectSports formData={formData} onUpdate={updateFormData} />
          )}

          {currentStep > 2 && currentStep <= 2 + totalDynamicSteps && (
             <StepSportDetails 
                sportName={currentSportForDetail}
                sportData={formData.sportsDetails[currentSportIndex] as SportDetail}
                onUpdate={updateSportDetail}
            />
          )}

          {currentStep === totalSteps && (
            <StepOverallSkill formData={formData} onUpdate={(data) => setFormData(p => ({...p, ...data}))} />
          )}

        </CardContent>
        <div className="p-6 pt-0 flex justify-between items-center">
          {currentStep > 1 ? (
            <Button variant="outline" onClick={handleBack} disabled={loading}>Back</Button>
          ) : <div />}
          {currentStep < totalSteps ? (
            <Button onClick={handleNext} disabled={loading}>Next</Button>
          ) : (
            <Button onClick={handleSubmit} disabled={loading}>
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : null}
                Finish & View Dashboard
            </Button>
          )}
        </div>
      </Card>
    </main>
  );
}
