import { Swords } from 'lucide-react';

export function MatchUpLogo() {
  return (
    <div className="flex items-center justify-center gap-2" >
        <Swords className="h-6 w-6 text-primary" />
        <span className="text-xl font-bold font-headline text-primary">MatchUp</span>
    </div>
  );
}
