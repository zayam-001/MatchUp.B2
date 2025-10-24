import { Flame } from 'lucide-react';

export function MatchUpLogo() {
  return (
    <div className="flex items-center justify-center gap-2" >
        <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-primary">
          <Flame className="h-5 w-5 text-primary-foreground" />
        </div>
        <span className="text-xl font-bold font-headline text-primary">MatchUp</span>
    </div>
  );
}
