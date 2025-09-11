import { CreateMatchForm } from "@/components/create-match-form";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function CreateMatchPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
            <h1 className="text-3xl font-bold font-headline">Create a New Match</h1>
            <p className="text-muted-foreground">Set up the details for your game and invite others to join.</p>
        </div>
         <Button variant="outline" asChild>
          <Link href="/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Link>
        </Button>
      </div>
      <CreateMatchForm />
    </div>
  );
}
