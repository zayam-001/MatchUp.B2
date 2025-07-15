
import type { ComponentType } from "react";
import { Bike, Mountain, Waves, Dumbbell, HeartPulse, Footprints, Volleyball, Disc, CircleDot, Target } from 'lucide-react';
import { BadmintonIcon } from "@/components/icons/badminton-icon";
import { BasketballIcon } from "@/components/icons/basketball-icon";
import { GolfIcon } from "@/components/icons/golf-icon";
import { PadelIcon } from "@/components/icons/padel-icon";
import { ParasportsIcon } from "@/components/icons/parasports-icon";
import { TableTennisIcon } from "@/components/icons/table-tennis-icon";
import { TennisIcon } from "@/components/icons/tennis-icon";

const HandPlatter = (props: React.ComponentProps<'svg'>) => ( // Placeholder for Yoga
  <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3a7 7 0 0 1 7 7c0 5-7 11-7 11s-7-6-7-11a7 7 0 0 1 7-7z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);


export const sportsList: {name: string, icon: ComponentType<any>}[] = [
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

export const skillLevels = ['Beginner', 'Skilled Beginner', 'Lower Intermediate', 'Intermediate', 'Upper Intermediate', 'Advance', 'Expert'];

export const skillLevelDefinitions: Record<string, string> = {
  'Beginner': 'Just starting out, learning basic rules and movements.',
  'Skilled Beginner': 'Understands basic rules, can perform fundamental movements, but lacks consistency.',
  'Lower Intermediate': 'Can consistently execute basic skills, understands game flow, but struggles with advanced techniques.',
  'Intermediate': 'Solid grasp of rules and techniques, comfortable in organized casual play.',
  'Upper Intermediate': 'Proficient in most techniques, good consistency, developing advanced strategies.',
  'Advance': 'Strong technical skills, excellent strategic understanding, can compete effectively.',
  'Expert': 'Mastered all aspects of the game, exceptional technique and strategic prowess.'
};
