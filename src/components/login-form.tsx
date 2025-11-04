
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signInWithEmailAndPassword, type User } from "firebase/auth";
import { auth, googleProvider, isFirebaseConfigured, firebaseInitializationError, signInWithPopup, facebookProvider } from "@/lib/firebase";
import { Loader2, Phone } from "lucide-react";
import { getUserProfile, saveUserProfile } from "@/services/user-service";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { PhoneAuthModal } from "./phone-auth-modal";

const formSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
});

function GoogleIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" {...props}>
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            <path d="M1 1h22v22H1z" fill="none"/>
        </svg>
    )
}

function FacebookIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
            <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.879V14.89h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v7.989C18.343 21.128 22 16.991 22 12z" />
        </svg>
    )
}

export function LoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [emailLoading, setEmailLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [facebookLoading, setFacebookLoading] = useState(false);
  const [isPhoneModalOpen, setPhoneModalOpen] = useState(false);

  const loading = emailLoading || googleLoading || facebookLoading;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const handleSignInSuccess = async (user: User) => {
    // This will create a profile if it doesn't exist, or merge info if it does.
    await saveUserProfile(user.uid, { 
        displayName: user.displayName || undefined, 
        email: user.email || undefined, 
        photoURL: user.photoURL || undefined
    });
    
    const profile = await getUserProfile(user.uid);
    if(profile && profile.profileComplete) {
        toast({ title: "Login Successful", description: "Redirecting to your dashboard..." });
        router.push('/dashboard');
    } else {
        toast({ title: "Login Successful", description: "Let's complete your profile..." });
        router.push('/onboarding');
    }
  }

  const handleSocialSignIn = async (provider: 'google' | 'facebook') => {
    const setLoading = provider === 'google' ? setGoogleLoading : setFacebookLoading;
    const authProvider = provider === 'google' ? googleProvider : facebookProvider;
    const providerName = provider.charAt(0).toUpperCase() + provider.slice(1);

    setLoading(true);
     if (!isFirebaseConfigured || firebaseInitializationError) {
        toast({ variant: "destructive", title: "Setup Required", description: "Firebase is not configured." });
        setLoading(false);
        return;
    }
    try {
        const result = await signInWithPopup(auth, authProvider);
        await handleSignInSuccess(result.user);
    } catch(error: any) {
        let description = "An unexpected error occurred. Please try again.";
        switch(error.code) {
            case 'auth/popup-closed-by-user': description = `The ${providerName} sign-in popup was closed before completing.`; break;
            case "auth/account-exists-with-different-credential": description = "An account already exists with this email. Please sign in using the method you originally used."; break;
            case "auth/operation-not-allowed": description = `${providerName} Sign-In is not enabled in your Firebase console.`; break;
            case 'auth/unauthorized-domain': description = `This domain is not authorized.`; break;
            default: description = error.message;
        }
        toast({ variant: "destructive", title: `${providerName} Sign-In Failed`, description });
    } finally {
        setLoading(false);
    }
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setEmailLoading(true);
    if (!isFirebaseConfigured || firebaseInitializationError) {
        toast({ variant: "destructive", title: "Setup Required", description: "Firebase is not configured." });
        setEmailLoading(false);
        return;
    }

    try {
      const userCredential = await signInWithEmailAndPassword(auth, values.email, values.password);
      await handleSignInSuccess(userCredential.user);
    } catch (error: any) {
      let description = "An unexpected error occurred. Please try again.";
      switch (error.code) {
        case "auth/invalid-credential":
        case "auth/user-not-found":
        case "auth/wrong-password":
        case "auth/invalid-email":
          description = "Invalid email or password. Please try again.";
          break;
        case "auth/too-many-requests":
          description = "Access to this account has been temporarily disabled. Please try again later.";
          break;
        default:
          description = "Your Firebase configuration might be invalid.";
      }
      toast({ variant: "destructive", title: "Login Failed", description });
    } finally {
        setEmailLoading(false);
    }
  }

  return (
    <>
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Welcome Back</CardTitle>
        <CardDescription>Enter your credentials to access your account.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input placeholder="you@example.com" {...field} disabled={loading}/>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="••••••••" {...field} disabled={loading}/>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full bg-accent hover:bg-accent/90" disabled={loading}>
              {emailLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Log In
            </Button>
          </form>
        </Form>
        <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">
                    Or continue with
                </span>
            </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <Button variant="outline" className="w-full" onClick={() => handleSocialSignIn('google')} disabled={loading}>
                {googleLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <GoogleIcon className="mr-2 h-4 w-4" />}
                Google
            </Button>
             <Button variant="outline" className="w-full" onClick={() => handleSocialSignIn('facebook')} disabled={loading}>
                {facebookLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FacebookIcon className="mr-2 h-4 w-4" />}
                Facebook
            </Button>
             <Button variant="outline" className="w-full" onClick={() => setPhoneModalOpen(true)} disabled={loading}>
                <Phone className="mr-2 h-4 w-4" />
                Phone
            </Button>
        </div>
        <div className="mt-4 text-center text-sm">
          Don't have an account?{" "}
          <Link href="/signup" className="underline text-primary">
            Sign up
          </Link>
        </div>
      </CardContent>
    </Card>
     <PhoneAuthModal 
        isOpen={isPhoneModalOpen}
        onClose={() => setPhoneModalOpen(false)}
        onSuccess={handleSignInSuccess}
      />
    </>
  );
}
