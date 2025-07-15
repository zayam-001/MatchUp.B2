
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

import { StepUserInfo } from '@/components/onboarding/step-user-info';
import { StepSelectSports } from '@/components/onboarding/step-select-sports';
import { StepSportDetails } from '@/components/onboarding/step-sport-details';
import { StepOverallSkill } from '@/components/onboarding/step-overall-skill';

export default function OnboardingPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    displayName: '',
    gender: '',
    selectedSportsNames: [] as string[],
    sportsPlayed: [] as any[],
    overallSkill: 'Beginner',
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
  
  // Calculate total steps dynamically
  const totalDynamicSteps = formData.selectedSportsNames.length > 0 ? formData.selectedSportsNames.length * 3 : 0;
  const totalSteps = 2 + totalDynamicSteps + 1;

  const currentSportIndex = Math.floor((currentStep - 3) / 3);
  const currentSportDetailStep = (currentStep - 3) % 3;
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
       // Initialize sportsPlayed array
       const initialSportsDetails = formData.selectedSportsNames.map(sportName => {
        const existingDetail = formData.sportsPlayed.find(s => s.name === sportName);
        return existingDetail || { name: sportName, level: 'Beginner', durationYears: 0, frequencyMonthly: 0 };
      });
      setFormData(prev => ({ ...prev, sportsPlayed: initialSportsDetails }));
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
      const updatedSportsPlayed = prev.sportsPlayed.map(sport =>
        sport.name === sportName ? { ...sport, [field]: value } : sport
      );
      return { ...prev, sportsPlayed: updatedSportsPlayed };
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
        await saveUserProfile(user, {
            skillLevel: formData.overallSkill,
            phoneNumber: '', // these are now in main profile page
            isPhoneVerified: false,
            cnic: '',
            dob: '',
            city: '',
            address: '',
            selectedSports: formData.sportsPlayed,
            locationCaptured: false,
            // new onboarding fields
            displayName: formData.displayName,
            gender: formData.gender,
            profileComplete: true,
        });
        router.push('/dashboard');
    } catch (e) {
        console.error("Onboarding submission failed:", e);
        setError('There was an error saving your profile. Please try again.');
    } finally {
        setLoading(false);
    }
  };

  if (authLoading) {
      return (
        <div className="flex min-h-screen items-center justify-center">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      )
  }

  const progressValue = (currentStep / totalSteps) * 100;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Complete Your Profile</CardTitle>
          <CardDescription>Let's get you set up to find your next match.</CardDescription>
          <Progress value={progressValue} className="mt-4" />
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
                sportData={formData.sportsPlayed[currentSportIndex]}
                subStep={currentSportDetailStep}
                onUpdate={updateSportDetail}
            />
          )}

          {currentStep === totalSteps && (
            <StepOverallSkill formData={formData} onUpdate={updateFormData} />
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
