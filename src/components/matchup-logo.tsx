
export function MatchUpLogo() {
  return (
    <div className="flex items-center justify-center gap-3" >
       <div className="h-10 w-10">
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <path
                d="M85,5 H15 C9.477,5 5,9.477 5,15 V85 C5,90.523 9.477,95 15,95 H85 C90.523,95 95,90.523 95,85 V15 C95,9.477 90.523,5 85,5 Z"
                stroke="hsl(var(--primary))" 
                fill="transparent" 
                strokeWidth="4"
            />

            {/* Grid lines */}
            <line x1="38" y1="10" x2="38" y2="90" stroke="hsl(var(--primary))" strokeWidth="3" />
            <line x1="62" y1="10" x2="62" y2="90" stroke="hsl(var(--primary))" strokeWidth="3" />
            <line x1="10" y1="38" x2="90" y2="38" stroke="hsl(var(--primary))" strokeWidth="3" />
            <line x1="10" y1="62" x2="90" y2="62" stroke="hsl(var(--primary))" strokeWidth="3" />

            {/* Icons */}
            {/* Padel Top Left */}
            <circle cx="24" cy="24" r="8" fill="none" stroke="hsl(var(--primary))" strokeWidth="2" />
            <circle cx="20" cy="22" r="1" fill="hsl(var(--primary))" />
            <circle cx="24" cy="22" r="1" fill="hsl(var(--primary))" />
            <circle cx="28" cy="22" r="1" fill="hsl(var(--primary))" />
            <circle cx="22" cy="26" r="1" fill="hsl(var(--primary))" />
            <circle cx="26" cy="26" r="1" fill="hsl(var(--primary))" />
            
            {/* Soccer Middle */}
            <circle cx="50" cy="50" r="8" fill="none" stroke="hsl(var(--primary))" strokeWidth="2" />
            <polygon points="50,44 53,48 50,52 47,48" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" strokeWidth="1" />
            <polygon points="50,52 53,56 47,56" fill="none" stroke="hsl(var(--primary))" strokeWidth="1" />
            <polygon points="50,44 53,40 47,40" fill="none" stroke="hsl(var(--primary))" strokeWidth="1" />
            <polygon points="45,46 42,50 45,54" fill="none" stroke="hsl(var(--primary))" strokeWidth="1" />
            <polygon points="55,46 58,50 55,54" fill="none" stroke="hsl(var(--primary))" strokeWidth="1" />

            {/* Table Tennis Middle Right */}
            <circle cx="76" cy="50" r="8" fill="hsl(var(--primary))" />
            <line x1="76" y1="58" x2="72" y2="62" stroke="hsl(var(--primary))" strokeWidth="2" />
            
            {/* Basketball Bottom Left */}
            <circle cx="24" cy="76" r="8" fill="none" stroke="hsl(var(--primary))" strokeWidth="2"/>
            <path d="M 18 70 C 22 74, 26 78, 30 82" fill="none" stroke="hsl(var(--primary))" strokeWidth="1.5" />
            <path d="M 18 82 C 22 78, 26 74, 30 70" fill="none" stroke="hsl(var(--primary))" strokeWidth="1.5" />
            <line x1="16" y1="76" x2="32" y2="76" stroke="hsl(var(--primary))" strokeWidth="1.5"/>

            {/* Cricket Bottom Right */}
            <path d="M72 70 L76 66" stroke="hsl(var(--primary))" strokeWidth="4" strokeLinecap="round" />
            <path d="M72 70 L 84 82" stroke="hsl(var(--primary))" strokeWidth="3" strokeLinecap="round" />

        </svg>
    </div>
        <span className="text-2xl font-bold font-headline text-primary">Match-up</span>
    </div>
  );
}
