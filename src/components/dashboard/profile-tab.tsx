
'use client';
import { useState, useEffect } from "react";
import { useAuth } from "@/context/auth-provider";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Pencil, Trash2 } from "lucide-react";
import { sportsList, skillLevels } from "@/lib/onboarding-data";
import { useRouter } from "next/navigation";


export const ProfileTab = ({ showMessage, setShowCompleteProfileModal }: { showMessage: (msg: string, type?: string) => void, setShowCompleteProfileModal: (show: boolean) => void }) => {
  const { user, userProfile } = useAuth();
  const router = useRouter();
  
  if (!userProfile) return (
      <Card>
          <CardHeader><CardTitle className="font-headline">Profile</CardTitle></CardHeader>
          <CardContent>
            <div className="text-center py-10">
                <p className="text-muted-foreground">Loading profile or profile not found.</p>
                <Skeleton className="h-40 w-full mt-4"/>
            </div>
          </CardContent>
      </Card>
  )

  return (
    <Card>
        <CardHeader>
            <div className="flex justify-between items-start">
                <div>
                    <CardTitle className="font-headline">My Profile</CardTitle>
                    <CardDescription>A summary of your information.</CardDescription>
                </div>
                <Button variant="ghost" size="icon" onClick={() => router.push('/profile')}>
                    <Pencil />
                    <span className="sr-only">Edit Profile</span>
                </Button>
            </div>
        </CardHeader>
        <CardContent>
            <div className="space-y-4">
                <p><span className="font-semibold text-muted-foreground">Display Name:</span> {userProfile.displayName}</p>
                <p><span className="font-semibold text-muted-foreground">Username:</span> {userProfile.username || 'N/A'}</p>
                <p><span className="font-semibold text-muted-foreground">Gender:</span> {userProfile.gender || 'N/A'}</p>
                <p><span className="font-semibold text-muted-foreground">Email:</span> {user?.email}</p>
                <p><span className="font-semibold text-muted-foreground">Overall Skill:</span> {userProfile.skillLevel}</p>
                 
                <div>
                    <h4 className="font-semibold text-muted-foreground">Sports</h4>
                     {(userProfile.sportsPlayed || []).length > 0 ? (
                        <ul className="list-disc list-inside">
                            {(userProfile.sportsPlayed || []).map((sport: any, index: number) => (
                                <li key={index}>
                                    {sport.name}: {sport.level}
                                </li>
                            ))}
                        </ul>
                     ) : (
                        <p className="text-sm">No sports added yet.</p>
                     )}
                </div>
                 {!userProfile.profileComplete && (
                    <Button onClick={() => router.push('/onboarding')} variant="destructive" className="mt-4">
                        Complete Profile Now
                    </Button>
                )}
            </div>
        </CardContent>
    </Card>
  );
};
