
import { CreateMatchForm } from "@/components/create-match-form";

export default function CreateMatchPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
            <h1 className="text-3xl font-bold font-headline">Create a Match</h1>
            <p className="text-muted-foreground">Set up the details for your game and invite others to join.</p>
        </div>
      </div>
      <CreateMatchForm />
    </div>
  );
}
