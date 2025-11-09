
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CreateFriendlyMatchForm } from '@/components/create-friendly-match-form';
import { CreateCompetitiveMatchForm } from '@/components/create-competitive-match-form';


export default function CreateMatchPage() {
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
            <h1 className="text-3xl font-bold font-headline">Create a Match (Step 1 of 3)</h1>
            <p className="text-muted-foreground">Set up the details for your game and find players.</p>
        </div>
      </div>

        <Tabs defaultValue="friendly" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="friendly">Friendly Match</TabsTrigger>
                <TabsTrigger value="competitive">Competitive Match</TabsTrigger>
            </TabsList>
            <TabsContent value="friendly">
                <Card>
                    <CardHeader>
                        <CardTitle>Create a Friendly Match</CardTitle>
                        <CardDescription>Create a casual match for fun. No MatchPoints required.</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                       <CreateFriendlyMatchForm />
                    </CardContent>
                </Card>
            </TabsContent>
            <TabsContent value="competitive">
                <Card>
                    <CardHeader>
                        <CardTitle>Create a Competitive Match</CardTitle>
                        <CardDescription>
                            Create a high-stakes match. This will cost 250 MatchPoints and will be featured more prominently.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                       <CreateCompetitiveMatchForm />
                    </CardContent>
                </Card>
            </TabsContent>
        </Tabs>
    </div>
  );
}
