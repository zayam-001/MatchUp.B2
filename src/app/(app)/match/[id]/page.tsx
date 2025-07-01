
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import Link from "next/link";

export default function MatchDetailsPage({ params }: { params: { id: string } }) {
  // Since placeholder data is removed, we can't find a match.
  // In a real app, you would fetch this from a database and return a 404 if not found.
  const match = null;

  if (!match) {
    return (
        <div className="space-y-6 text-center py-10">
            <AlertTriangle className="mx-auto h-16 w-16 text-destructive" />
            <h1 className="text-3xl font-bold font-headline">Match Not Found</h1>
            <p className="text-muted-foreground">
                The match you are looking for does not exist or may have been cancelled.
            </p>
            <Button variant="outline" asChild>
                <Link href="/dashboard">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Dashboard
                </Link>
            </Button>
        </div>
    );
  }

  // This part of the code is now unreachable but kept for future reference
  // when a database is integrated.
  const isFull = false;

  return (
    <div className="space-y-6">
       <div>
        <Button variant="outline" asChild>
          <Link href="/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Matches
          </Link>
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-3xl">Match Details</CardTitle>
          <CardDescription className="text-lg">Venue details would show here</CardDescription>
        </CardHeader>
        <CardContent>
            {/* Content would go here */}
        </CardContent>
      </Card>
    </div>
  );
}
