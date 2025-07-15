
import type { ComponentType } from "react";
import { Bike, Mountain, Waves, Dumbbell, HeartPulse, Footprints, Volleyball, Disc, CircleDot, Target } from 'lucide-react';

// --- Custom SVG Icon Components ---
const ParasportsIcon = (props: React.ComponentProps<'svg'>) => (
  <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="4" r="2" />
    <path d="M12 12h-4l-3 3" />
    <circle cx="6" cy="18" r="3" />
    <path d="M19 12h-2" />
    <path d="M15 12h-1.5" />
    <path d="M19 19l-3.5-2" />
  </svg>
);
const BadmintonIcon = (props: React.ComponentProps<'svg'>) => (
  <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m15 18-6-6" />
    <path d="m18 15-6-6" />
    <path d="m12 12-6-6" />
    <path d="m18 9-6-6" />
    <path d="m21 6-6-6" />
    <path d="m3 21 6-6" />
  </svg>
);
const TennisIcon = (props: React.ComponentProps<'svg'>) => (
  <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m15.5 15.5 2.5 2.5" />
    <path d="M11 11c3.9-3.9 3.9-10.2 0-14.1-3.9-3.9-10.2-3.9-14.1 0 3.9 3.9 10.2 3.9 14.1 0z" />
    <circle cx="18" cy="18" r="4" />
  </svg>
);
const PadelIcon = (props: React.ComponentProps<'svg'>) => (
  <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 12c-2.8 0-5 2.2-5 5s2.2 5 5 5 5-2.2 5-5-2.2-5-5-5z" />
    <path d="m12 12-6-6" />
    <path d="M12 12h.01" />
  </svg>
);
const BasketballIcon = (props: React.ComponentProps<'svg'>) => (
  <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 12c-2.8 0-5 2.2-5 5s2.2 5 5 5 5-2.2 5-5-2.2-5-5-5z" />
    <path d="M12 12V2" />
    <path d="m5 7 14 0" />
    <path d="M5 7a7 7 0 0 0 14 0" />
  </svg>
);
const GolfIcon = (props: React.ComponentProps<'svg'>) => (
  <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 18h-3l-6-6-3 3h-3" />
    <path d="M18 18v-3" />
    <path d="M18 15l-3-3" />
  </svg>
);
const TableTennisIcon = (props: React.ComponentProps<'svg'>) => (
  <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 12c2.8 0 5-2.2 5-5s-2.2-5-5-5-5 2.2-5 5 2.2 5 5 5z" />
    <path d="M12 12c-2.8 0-5 2.2-5 5s2.2 5 5 5 5-2.2 5-5-2.2-5-5-5z" />
    <path d="m12 12-6-6" />
    <path d="m18 6-6 6" />
  </svg>
);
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
