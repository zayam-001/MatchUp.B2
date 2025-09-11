
'use client';

import type { ComponentProps } from 'react';
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Bike, Mountain, Waves, PersonStanding, Dumbbell, HeartPulse, Footprints, Volleyball, Disc, CircleDot, Target, Puzzle, Gamepad2, Music4 } from 'lucide-react';
import { BadmintonIcon } from '@/components/icons/badminton-icon';
import { BasketballIcon } from '@/components/icons/basketball-icon';
import { GolfIcon } from '@/components/icons/golf-icon';
import { PadelIcon } from '@/components/icons/padel-icon';
import { ParasportsIcon } from '@/components/icons/parasports-icon';
import { TableTennisIcon } from '@/components/icons/table-tennis-icon';
import { TennisIcon } from '@/components/icons/tennis-icon';
import { HandPlatter } from '@/components/icons/hand-platter-icon';
import { CricketIcon } from '@/components/icons/cricket-icon';
import { FootballIcon } from '@/components/icons/football-icon';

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
    { name: 'Football', icon: FootballIcon },
    { name: 'Volleyball', icon: Volleyball },
    { name: 'Golf', icon: GolfIcon },
    { name: 'Padel', icon: PadelIcon },
    { name: 'Tennis', icon: TennisIcon },
    { name: 'Basketball', icon: BasketballIcon },
    { name: 'Zumba', icon: Music4 },
    { name: 'Cricket', icon: CricketIcon },
    { name: 'Chess', icon: Puzzle },
    { name: 'E-sports', icon: Gamepad2 },
    { name: 'Salsa', icon: Music4 }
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
