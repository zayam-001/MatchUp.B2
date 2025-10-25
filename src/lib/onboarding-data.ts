
import type { ComponentType } from "react";
import { Bike, Mountain, Waves, Dumbbell, HeartPulse, Footprints, Volleyball, Disc } from 'lucide-react';
import { BadmintonIcon } from "@/components/icons/badminton-icon";
import { BasketballIcon } from "@/components/icons/basketball-icon";
import { GolfIcon } from "@/components/icons/golf-icon";
import { PadelIcon } from "@/components/icons/padel-icon";
import { ParasportsIcon } from "@/components/icons/parasports-icon";
import { TableTennisIcon } from "@/components/icons/table-tennis-icon";
import { TennisIcon } from "@/components/icons/tennis-icon";
import { HandPlatter } from "@/components/icons/hand-platter-icon";

export const sportsList: {name: string, icon: ComponentType<any>}[] = [
    { name: 'Badminton', icon: BadmintonIcon },
    { name: 'Basketball', icon: BasketballIcon },
    { name: 'Beach Tennis', icon: TennisIcon },
    { name: 'BMX', icon: Bike },
    { name: 'Climbing', icon: Mountain },
    { name: 'Cycling', icon: Bike },
    { name: 'Football', icon: Disc },
    { name: 'Golf', icon: GolfIcon },
    { name: 'Gym', icon: Dumbbell },
    { name: 'Padel', icon: PadelIcon },
    { name: 'Parasports', icon: ParasportsIcon },
    { name: 'Pilates', icon: HeartPulse },
    { name: 'Running', icon: Footprints },
    { name: 'Squash', icon: Disc },
    { name: 'Swimming', icon: Waves },
    { name: 'Table Tennis', icon: TableTennisIcon },
    { name: 'Tennis', icon: TennisIcon },
    { name: 'Volleyball', icon: Volleyball },
    { name: 'Yoga', icon: HandPlatter },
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
