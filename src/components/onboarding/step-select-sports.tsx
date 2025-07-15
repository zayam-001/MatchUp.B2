
'use client';

import type { ComponentProps } from 'react';
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Bike, Mountain, Waves, PersonStanding, Dumbbell, HeartPulse, HandPlatter, Footprints, Volleyball, Disc, CircleDot, Target } from 'lucide-react';

// --- Custom SVG Icon Components ---
const ParasportsIcon = (props: ComponentProps<'svg'>) => (
  <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="4" r="2" />
    <path d="M12 12h-4l-3 3" />
    <circle cx="6" cy="18" r="3" />
    <path d="M19 12h-2" />
    <path d="M15 12h-1.5" />
    <path d="M19 19l-3.5-2" />
  </svg>
);
const BadmintonIcon = (props: ComponentProps<'svg'>) => (
  <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m15 18-6-6" />
    <path d="m18 15-6-6" />
    <path d="m12 12-6-6" />
    <path d="m18 9-6-6" />
    <path d="m21 6-6-6" />
    <path d="m3 21 6-6" />
  </svg>
);
const TennisIcon = (props: ComponentProps<'svg'>) => (
  <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m15.5 15.5 2.5 2.5" />
    <path d="M11 11c3.9-3.9 3.9-10.2 0-14.1-3.9-3.9-10.2-3.9-14.1 0 3.9 3.9 10.2 3.9 14.1 0z" />
    <circle cx="18" cy="18" r="4" />
  </svg>
);
const PadelIcon = (props: ComponentProps<'svg'>) => (
  <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 12c-2.8 0-5 2.2-5 5s2.2 5 5 5 5-2.2 5-5-2.2-5-5-5z" />
    <path d="m12 12-6-6" />
    <path d="M12 12h.01" />
  </svg>
);
const BasketballIcon = (props: ComponentProps<'svg'>) => (
  <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 12c-2.8 0-5 2.2-5 5s2.2 5 5 5 5-2.2 5-5-2.2-5-5-5z" />
    <path d="M12 12V2" />
    <path d="m5 7 14 0" />
    <path d="M5 7a7 7 0 0 0 14 0" />
  </svg>
);
const GolfIcon = (props: ComponentProps<'svg'>) => (
  <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 18h-3l-6-6-3 3h-3" />
    <path d="M18 18v-3" />
    <path d="M18 15l-3-3" />
  </svg>
);
const TableTennisIcon = (props: ComponentProps<'svg'>) => (
  <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 12c2.8 0 5-2.2 5-5s-2.2-5-5-5-5 2.2-5 5 2.2 5 5 5z" />
    <path d="M12 12c-2.8 0-5 2.2-5 5s2.2 5 5 5 5-2.2 5-5-2.2-5-5-5z" />
    <path d="m12 12-6-6" />
    <path d="m18 6-6 6" />
  </svg>
);


const SPORTS_LIST = [
    { name: 'BMX', icon: Bike },
    { name: 'Climbing', icon: Mountain },
    { name: 'Swimming', icon: Waves },
    { name: 'Table Tennis', icon: TableTennisIcon },
    { name: 'Parasports', icon: ParasportsIcon },
    { name: 'Badminton', icon: BadmintonIcon },
    { name: 'Gym', icon: Dumbbell },
    { name: 'Pilates', icon: HeartPulse },
    { name: 'Yoga', icon: HandPlatter },
    { name: 'Beach Tennis', icon: TennisIcon },
    { name: 'Running', icon: Footprints },
    { name: 'Cycling', icon: Bike },
    { name: 'Squash', icon: Disc },
    { name: 'Football', icon: Disc },
    { name: 'Volleyball', icon: Volleyball },
    { name: 'Golf', icon: GolfIcon },
    { name: 'Padel', icon: PadelIcon },
    { name: 'Tennis', icon: TennisIcon },
    { name: 'Basketball', icon: BasketballIcon }
];


interface StepSelectSportsProps {
    formData: {
        selectedSportsNames: string[];
    };
    onUpdate: (data: { selectedSportsNames: string[] }) => void;
}

export function StepSelectSports({ formData, onUpdate }: StepSelectSportsProps) {
    const handleSportSelection = (sportName: string) => {
        const newSelection = formData.selectedSportsNames.includes(sportName)
            ? formData.selectedSportsNames.filter(name => name !== sportName)
            : [...formData.selectedSportsNames, sportName];
        onUpdate({ selectedSportsNames: newSelection });
    };

    return (
        <div className="space-y-6 animate-in fade-in-50 duration-300">
            <div>
                <h3 className="text-xl font-semibold font-headline">Which sports do you play?</h3>
                <p className="text-muted-foreground text-sm">Select all that apply. We'll ask for details next.</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {SPORTS_LIST.map(sport => (
                    <div key={sport.name} className="flex items-center space-x-2 rounded-md border p-3 hover:bg-accent/50 has-[[data-state=checked]]:bg-accent/80 transition-colors has-[[data-state=checked]]:text-accent-foreground">
                        <Checkbox
                            id={sport.name}
                            checked={formData.selectedSportsNames.includes(sport.name)}
                            onCheckedChange={() => handleSportSelection(sport.name)}
                        />
                        <Label htmlFor={sport.name} className="w-full cursor-pointer flex items-center gap-2">
                            <sport.icon className="h-4 w-4" />
                            {sport.name}
                        </Label>
                    </div>
                ))}
            </div>
        </div>
    );
}
