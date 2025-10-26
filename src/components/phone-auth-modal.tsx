
'use client';

import { useState, useEffect, useRef } from 'react';
import type { User, ConfirmationResult } from 'firebase/auth';
import { auth, RecaptchaVerifier, signInWithPhoneNumber } from '@/lib/firebase';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Loader2, Phone, MessageSquare } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { AlertTriangle } from 'lucide-react';

interface PhoneAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: User) => void;
}

export function PhoneAuthModal({ isOpen, onClose, onSuccess }: PhoneAuthModalProps) {
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [verificationCode, setVerificationCode] = useState('');
    const [step, setStep] = useState<'phoneNumber' | 'verificationCode'>('phoneNumber');
    
    const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
    const recaptchaContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isOpen && step === 'phoneNumber' && recaptchaContainerRef.current) {
            // Ensure the container is empty before creating a new verifier
            recaptchaContainerRef.current.innerHTML = '';
            
            // Delay to ensure DOM is ready for recaptcha
            const timer = setTimeout(() => {
                try {
                     if (recaptchaContainerRef.current && !window.recaptchaVerifier) {
                        window.recaptchaVerifier = new RecaptchaVerifier(auth, recaptchaContainerRef.current!, {
                            'size': 'invisible',
                            'callback': (response: any) => {
                                // reCAPTCHA solved, allow signInWithPhoneNumber.
                            },
                             'expired-callback': () => {
                                // Response expired. Ask user to solve reCAPTCHA again.
                                toast({ variant: 'destructive', title: 'reCAPTCHA Expired', description: 'Please try sending the code again.' });
                            }
                        });
                        window.recaptchaVerifier.render(); // Explicitly render if it's invisible
                    }
                } catch(e: any) {
                    console.error("Recaptcha verifier error", e);
                    setError(`Recaptcha Error: ${e.message}. Ensure your domain is authorized in Firebase.`);
                }
            }, 500);

            return () => clearTimeout(timer);
        }
    }, [isOpen, step, toast]);

    const handleSendCode = async () => {
        setError('');
        if (!phoneNumber.match(/^\+[1-9]\d{1,14}$/)) {
            setError('Please enter a valid phone number with a country code (e.g., +14155552671).');
            return;
        }
        setLoading(true);
        try {
            const verifier = window.recaptchaVerifier;
            if (!verifier) throw new Error("RecaptchaVerifier not initialized.");

            const result = await signInWithPhoneNumber(auth, phoneNumber, verifier);
            setConfirmationResult(result);
            setStep('verificationCode');
            toast({ title: 'Verification Code Sent', description: `A code has been sent to ${phoneNumber}.` });
        } catch (e: any) {
            console.error('Phone sign-in error:', e);
            let description = "An unexpected error occurred. Please try again.";
            if (e.code === 'auth/invalid-phone-number') {
                description = "The phone number is not valid.";
            } else if (e.code === 'auth/too-many-requests') {
                description = "You've requested too many codes. Please try again later.";
            }
             else if (e.message.includes('reCAPTCHA')) {
                description = "reCAPTCHA check failed. Please refresh and try again."
            }
            setError(description);
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyCode = async () => {
        setError('');
        if (verificationCode.length !== 6) {
            setError('Please enter the 6-digit verification code.');
            return;
        }
        if (!confirmationResult) {
            setError('Verification process was not started correctly. Please go back.');
            return;
        }
        setLoading(true);
        try {
            const credential = await confirmationResult.confirm(verificationCode);
            onSuccess(credential.user);
            onClose();
        } catch (e: any) {
            console.error('Code verification error:', e);
            let description = "An unexpected error occurred.";
            if (e.code === 'auth/invalid-verification-code') {
                description = "The code you entered is invalid. Please try again.";
            } else if (e.code === 'auth/code-expired') {
                 description = "The verification code has expired. Please request a new one.";
            }
            setError(description);
        } finally {
            setLoading(false);
        }
    };

    const handleModalClose = () => {
        // Reset state on close
        setPhoneNumber('');
        setVerificationCode('');
        setError('');
        setStep('phoneNumber');
        setLoading(false);
        setConfirmationResult(null);
        if (window.recaptchaVerifier) {
            window.recaptchaVerifier.clear();
            window.recaptchaVerifier = undefined;
        }
        onClose();
    }


    return (
        <Dialog open={isOpen} onOpenChange={handleModalClose}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                    <Phone className="h-5 w-5 text-primary" />
                    Sign In with Phone
                </DialogTitle>
                <DialogDescription>
                  {step === 'phoneNumber' ? 'Enter your phone number to receive a verification code.' : 'Enter the code sent to your phone.'}
                </DialogDescription>
            </DialogHeader>

             {error && (
                <Alert variant="destructive" className="my-4">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            {step === 'phoneNumber' ? (
                 <div className="space-y-4 py-4">
                    <Input 
                        type="tel"
                        placeholder="+1 415 555 2671"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        disabled={loading}
                    />
                    <Button onClick={handleSendCode} disabled={loading} className="w-full">
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Send Verification Code
                    </Button>
                    <div ref={recaptchaContainerRef}></div>
                </div>
            ) : (
                <div className="space-y-4 py-4">
                     <Input 
                        type="text"
                        placeholder="123456"
                        value={verificationCode}
                        onChange={(e) => setVerificationCode(e.target.value)}
                        disabled={loading}
                        maxLength={6}
                    />
                    <Button onClick={handleVerifyCode} disabled={loading} className="w-full">
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Verify & Sign In
                    </Button>
                     <Button variant="link" onClick={() => { setStep('phoneNumber'); setError(''); }}>
                        Use a different phone number
                    </Button>
                </div>
            )}
        </DialogContent>
        </Dialog>
    );
}

// Add recaptchaVerifier to the window interface for global access
declare global {
  interface Window {
    recaptchaVerifier?: RecaptchaVerifier;
  }
}
