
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
import { collection, addDoc } from 'firebase/firestore';

import { StepUserInfo } from '@/components/onboarding/step-user-info';
import { StepSelectSports } from '@/components/onboarding/step-select-sports';
import { StepSportDetails } from '@/components/onboarding/step-sport-details';
import { StepOverallSkill } from '@/components/onboarding/step-overall-skill';
import type { SportDetail } from '@/lib/types';

export default function OnboardingPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    displayName: '',
    gender: '',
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
    if (currentStep === 1 && (!formData.displayName || !formData.gender)) {
      setError('Please provide your name and gender.');
      return;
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
        // Save the main user profile
        await saveUserProfile(user.uid, {
            displayName: formData.displayName,
            email: user.email,
            gender: formData.gender,
            overallSkillLevel: formData.overallSkillLevel,
            profileComplete: true,
        });

        // Save each sport detail as a separate document
        for (const sportDetail of formData.sportsDetails) {
            await addDoc(collection(db, 'sportDetails'), {
                ...sportDetail,
                userId: user.uid,
            });
        }
        
        router.push('/dashboard');
    } catch (e) {
        console.error("Onboarding submission failed:", e);
        setError('There was an error saving your profile. Please try again.');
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
