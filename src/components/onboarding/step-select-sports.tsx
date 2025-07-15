
'use client';

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Bike, Mountain, Waves, PersonStanding, Dumbbell, HeartPulse, HandPlatter, Footprints, SoccerBall, Volleyball, Disc, TennisRacket, CircleDot, Target, Shuttlecock } from 'lucide-react';

const SPORTS_LIST = [
    { name: 'BMX', icon: Bike },
    { name: 'Climbing', icon: Mountain },
    { name: 'Swimming', icon: Waves },
    { name: 'Table Tennis', icon: Disc },
    { name: 'Parasports', icon: PersonStanding },
    { name: 'Badminton', icon: Shuttlecock },
    { name: 'Gym', icon: Dumbbell },
    { name: 'Pilates', icon: HeartPulse },
    { name: 'Yoga', icon: HandPlatter },
    { name: 'Beach Tennis', icon: TennisRacket },
    { name: 'Running', icon: Footprints },
    { name: 'Cycling', icon: Bike },
    { name: 'Squash', icon: TennisRacket },
    { name: 'Football', icon: SoccerBall },
    { name: 'Volleyball', icon: Volleyball },
    { name: 'Golf', icon: Target },
    { name: 'Padel', icon: TennisRacket },
    { name: 'Tennis', icon: TennisRacket },
    { name: 'Basketball', icon: CircleDot }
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

    