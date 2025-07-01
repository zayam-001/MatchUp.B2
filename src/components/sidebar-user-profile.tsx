
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-provider';
import { signOut, auth } from '@/lib/firebase';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { LogOut } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function SidebarUserProfile() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const { toast } = useToast();

    const handleSignOut = async () => {
        try {
            await signOut(auth);
            toast({
                title: "Signed Out",
                description: "You have been successfully signed out.",
            });
            router.push('/');
        } catch (error) {
            console.error("Sign out error:", error);
            toast({
                variant: "destructive",
                title: "Sign Out Failed",
                description: "There was an error signing you out. Please try again.",
            });
        }
    };

    if (loading) {
        return (
             <div className="flex items-center gap-3 p-2 border-t border-sidebar-border">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-1">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-32" />
                </div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="p-2 border-t border-sidebar-border">
                <Button variant="ghost" className="w-full" asChild>
                    <Link href="/">Log In</Link>
                </Button>
            </div>
        );
    }
    
    const fallbackLetter = user.displayName ? user.displayName.charAt(0).toUpperCase() : (user.email ? user.email.charAt(0).toUpperCase() : 'U');

    return (
        <div className="flex items-center gap-3 p-2 border-t border-sidebar-border">
            <Avatar className="h-10 w-10">
                {user.photoURL && <AvatarImage src={user.photoURL} alt={user.displayName || 'User'} />}
                <AvatarFallback>{fallbackLetter}</AvatarFallback>
            </Avatar>
            <div className="flex-1 overflow-hidden">
                <p className="font-semibold text-sm truncate">{user.displayName || 'New User'}</p>
                <p className="text-xs text-sidebar-foreground/70 truncate">{user.email}</p>
            </div>
            <Button variant="ghost" size="icon" className="text-sidebar-foreground/70 hover:text-sidebar-foreground" onClick={handleSignOut}>
                <LogOut className="h-5 w-5" />
            </Button>
        </div>
    );
}
