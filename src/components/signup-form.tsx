
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth, googleProvider, isFirebaseConfigured, firebaseInitializationError, signInWithPopup } from "@/lib/firebase";
import { Loader2 } from "lucide-react";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";


const formSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string()
    .min(6, { message: "Password must be at least 6 characters." })
    .regex(/[a-z]/, { message: "Password must contain at least one lowercase letter." })
    .regex(/[A-Z]/, { message: "Password must contain at least one uppercase letter." }),
  skillLevel: z.enum(["Beginner", "Intermediate", "Advanced", "Pro"]),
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

export function SignupForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [emailLoading, setEmailLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const loading = emailLoading || googleLoading;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      skillLevel: "Intermediate",
    },
  });

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    if (!isFirebaseConfigured || firebaseInitializationError) {
        toast({
            variant: "destructive",
            title: "Setup Required",
            description: firebaseInitializationError
                ? "Your Firebase configuration is invalid. Please check your .env file and console."
                : "Firebase is not configured. Please add your credentials to the .env file.",
        });
        setGoogleLoading(false);
        return;
    }
    try {
        await signInWithPopup(auth, googleProvider);
        toast({
            title: "Sign Up Successful",
            description: "Redirecting to your dashboard...",
        });
        router.push('/dashboard');
    } catch(error: any) {
        let description = "An unexpected error occurred. Please try again.";
        switch(error.code) {
            case 'auth/popup-closed-by-user':
                description = "The sign-up popup was closed before completing. Please try again.";
                break;
            case "auth/account-exists-with-different-credential":
                description = "An account already exists with this email address. Please sign in using the method you originally used.";
                break;
            case "auth/operation-not-allowed":
                description = "Google Sign-In is not enabled. Please enable it in the Firebase console's Authentication section.";
                break;
            case 'auth/unauthorized-domain':
                description = `This domain (${window.location.hostname}) is not authorized. Please add it to your Firebase project's authorized domains list.`;
                break;
            default:
                description = error.message;
        }
        toast({
            variant: "destructive",
            title: "Google Sign-Up Failed",
            description: description,
        });
    } finally {
        setGoogleLoading(false);
    }
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setEmailLoading(true);

    if (!isFirebaseConfigured || firebaseInitializationError) {
        toast({
            variant: "destructive",
            title: "Setup Required",
            description: firebaseInitializationError
                ? "Your Firebase configuration is invalid. Please check your .env file and console."
                : "Firebase is not configured. Please add your credentials to the .env file.",
        });
        setEmailLoading(false);
        return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
      
      if (userCredential.user) {
          try {
            await updateProfile(userCredential.user, {
                displayName: values.name
            });
          } catch (profileError) {
              console.error("Failed to update profile:", profileError);
              toast({
                  variant: "destructive",
                  title: "Profile Update Failed",
                  description: "Your account was created, but we couldn't set your name. You can update it in your profile later.",
              });
          }
      }

      toast({
        title: "Account Created",
        description: "Redirecting to your dashboard...",
      });
      router.push("/dashboard");

    } catch (error: any) {
      console.error("Signup Error:", error.code, error.message);
      let description = "An unexpected error occurred. Please try again.";
      
      switch (error.code) {
        case "auth/email-already-in-use":
          description = "This email address is already registered.";
          break;
        case "auth/weak-password":
          description = "The password is too weak. Please choose a stronger password.";
          break;
        case "auth/password-does-not-meet-requirements":
          description = "Password does not meet requirements. It must include at least one uppercase and one lowercase letter.";
          break;
        case "auth/operation-not-allowed":
          description = "Email/Password sign-up is not enabled. Please enable it in the Firebase console's Authentication section.";
          break;
        case "auth/invalid-api-key":
        case "auth/project-not-found":
        case "auth/auth-domain-config-required":
        case "auth/configuration-not-found":
          description =
            "Your Firebase configuration is invalid. Please check your .env file.";
          break;
        default:
          description = error.message;
      }
       toast({
        variant: "destructive",
        title: "Sign Up Failed",
        description: description,
      });
    } finally {
        setEmailLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Create an Account</CardTitle>
        <CardDescription>Join the community and find your next match.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="John Doe" {...field} disabled={loading}/>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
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
             <FormField
              control={form.control}
              name="skillLevel"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Skill Level</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} disabled={loading}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select your skill level" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Beginner">Beginner</SelectItem>
                      <SelectItem value="Intermediate">Intermediate</SelectItem>
                      <SelectItem value="Advanced">Advanced</SelectItem>
                      <SelectItem value="Pro">Pro</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full bg-accent hover:bg-accent/90" disabled={loading}>
              {emailLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Sign Up
            </Button>
          </form>
        </Form>
        <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">
                    Or continue with
                </span>
            </div>
        </div>
        <Button variant="outline" className="w-full" onClick={handleGoogleSignIn} disabled={loading}>
            {googleLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <GoogleIcon className="mr-2 h-4 w-4" />}
            Sign Up with Google
        </Button>
        <div className="mt-4 text-center text-sm">
          Already have an account?{" "}
          <Link href="/" className="underline text-primary">
            Log in
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
