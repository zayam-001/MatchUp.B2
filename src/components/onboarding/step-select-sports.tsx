
'use client';

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

const SPORTS_LIST = ['BMX', 'Climbing', 'Swimming', 'Table Tennis', 'Parasports', 'Badminton', 'Gym', 'Pilates', 'Yoga', 'Beach Tennis', 'Running', 'Cycling', 'Squash', 'Football', 'Volleyball', 'Golf', 'Padel', 'Tennis', 'Basketball'];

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
                    <div key={sport} className="flex items-center space-x-2 rounded-md border p-3 hover:bg-accent/50 has-[[data-state=checked]]:bg-accent/80 transition-colors">
                        <Checkbox
                            id={sport}
                            checked={formData.selectedSportsNames.includes(sport)}
                            onCheckedChange={() => handleSportSelection(sport)}
                        />
                        <Label htmlFor={sport} className="w-full cursor-pointer">{sport}</Label>
                    </div>
                ))}
            </div>
        </div>
    );
}
