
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
    { name: 'Cricket', icon: Disc },
    { name: 'Cycling', icon: Bike },
    { name: 'Football', icon: Disc },
    { name: 'Golf', icon: GolfIcon },
    { name: 'Hockey', icon: Disc },
    { name: 'Padel', icon: PadelIcon },
    { name: 'Parasports', icon: ParasportsIcon },
    { name: 'Snooker', icon: Disc },
    { name: 'Squash', icon: Disc },
    { name: 'Table Tennis', icon: TableTennisIcon },
    { name: 'Tennis', icon: TennisIcon },
    { name: 'Volleyball', icon: Volleyball },
].sort((a, b) => a.name.localeCompare(b.name));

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

export const sportSkillTags: Record<string, string[]> = {
    'Padel': ['Strong Forehand', 'Solid Backhand', 'Powerful Serve', 'Quick Volleys', 'Great Teamwork', 'Defensive Wall'],
    'Tennis': ['Big Serve', 'Topspin Forehand', 'Slice Backhand', 'Net Player', 'Baseline Player', 'Good Stamina'],
    'Cricket': ['Pace Bowler', 'Spin Bowler', 'Aggressive Batsman', 'Defensive Batsman', 'Agile Fielder', 'Good Wicketkeeper'],
    'Football': ['Clinical Finisher', 'Playmaker', 'Solid Defender', 'Speedy Winger', 'Workhorse Midfielder', 'Goalkeeping Expert'],
    'Basketball': ['3-Point Shooter', 'Strong Rebounder', 'Playmaker Guard', 'Lockdown Defender', 'Post-up Player'],
    'Badminton': ['Clear', 'Drop Shot', 'Smash', 'Drive', 'Serve', 'Footwork', 'Net Play'],
    'Hockey': ['Drag-flick', 'Dribbling', 'Tackling', 'Passing', 'Shooting'],
    'Default': ['Good Attitude', 'Punctual', 'Team Player', 'Skilled', 'Competitive', 'Friendly'],
};


export const sportsWithPositions: Record<string, string[]> = {
    "Football": ["Goalkeeper", "Defender", "Midfielder", "Forward"],
    "Hockey": ["Goalkeeper", "Defender", "Midfielder", "Forward"],
    "Cricket": ["Batsman", "Bowler", "All-rounder", "Wicketkeeper"],
    "Basketball": ["Point Guard", "Shooting Guard", "Small Forward", "Power Forward", "Center"],
    "Padel": ["Player"],
    "Tennis": ["Player"],
    "Badminton": ["Player"],
    "Table Tennis": ["Player"],
    "Pickleball": ["Player"],
    "Snooker": ["Player"],
};
