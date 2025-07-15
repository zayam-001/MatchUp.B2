
'use client';

import { useState } from 'react';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';

const SKILL_LEVELS = ['Beginner', 'Skilled Beginner', 'Lower Intermediate', 'Intermediate', 'Upper Intermediate', 'Advance', 'Expert'];
const DURATION_YEARS = Array.from({ length: 9 }, (_, i) => i.toString()); // 0-8
const FREQUENCY_MONTHLY = Array.from({ length: 12 }, (_, i) => i.toString()); // 0-11

const skillLevelDefinitions: Record<string, string> = {
  'Beginner': 'Just starting out, learning basic rules and movements.',
  'Skilled Beginner': 'Understands basic rules, can perform fundamental movements, but lacks consistency.',
  'Lower Intermediate': 'Can consistently execute basic skills, understands game flow, but struggles with advanced techniques.',
  'Intermediate': 'Solid grasp of rules and techniques, comfortable in organized casual play.',
  'Upper Intermediate': 'Proficient in most techniques, good consistency, developing advanced strategies.',
  'Advance': 'Strong technical skills, excellent strategic understanding, can compete effectively.',
  'Expert': 'Mastered all aspects of the game, exceptional technique and strategic prowess.'
};

interface StepSportDetailsProps {
    sportName: string;
    sportData: {
        level: string;
        durationYears: number;
        frequencyMonthly: number;
    };
    subStep: number;
    onUpdate: (sportName: string, field: string, value: any) => void;
}

export function StepSportDetails({ sportName, sportData, subStep, onUpdate }: StepSportDetailsProps) {
  const [hoveredLevel, setHoveredLevel] = useState<string | null>(null);

  const renderSubStep = () => {
    switch (subStep) {
      case 0: // Skill Level
        return (
          <div className="space-y-4">
            <Label>Skill Level for {sportName}</Label>
            <div className="relative">
                <Select value={sportData.level} onValueChange={(value) => onUpdate(sportName, 'level', value)}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select skill level" />
                    </SelectTrigger>
                    <SelectContent>
                        {SKILL_LEVELS.map(level => (
                            <SelectItem key={level} value={level} onMouseEnter={() => setHoveredLevel(level)} onMouseLeave={() => setHoveredLevel(null)}>
                                {level}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
            <p className="text-sm text-muted-foreground h-10">
                {hoveredLevel ? skillLevelDefinitions[hoveredLevel] : 'Hover over an option to see its definition.'}
            </p>
          </div>
        );
      case 1: // Duration
        return (
          <div className="space-y-2">
            <Label htmlFor="duration">Years Playing {sportName}</Label>
            <Select 
                value={sportData.durationYears.toString()} 
                onValueChange={(value) => onUpdate(sportName, 'durationYears', parseInt(value))}
            >
                <SelectTrigger id="duration">
                    <SelectValue placeholder="Select duration" />
                </SelectTrigger>
                <SelectContent>
                    {DURATION_YEARS.map(year => <SelectItem key={year} value={year}>{year === '0' ? 'Less than a year' : `${year} years`}</SelectItem>)}
                    <SelectItem value="8">8+ years</SelectItem>
                </SelectContent>
            </Select>
          </div>
        );
      case 2: // Frequency
        return (
          <div className="space-y-2">
            <Label htmlFor="frequency">Times Per Month You Play {sportName}</Label>
             <Select 
                value={sportData.frequencyMonthly.toString()} 
                onValueChange={(value) => onUpdate(sportName, 'frequencyMonthly', parseInt(value))}
            >
                <SelectTrigger id="frequency">
                    <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                    {FREQUENCY_MONTHLY.map(freq => <SelectItem key={freq} value={freq}>{freq === '0' ? 'Less than once a month' : `${freq} times`}</SelectItem>)}
                    <SelectItem value="11">11+ times</SelectItem>
                </SelectContent>
            </Select>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in-50 duration-300">
         <div>
            <h3 className="text-xl font-semibold font-headline">About Your <span className="text-primary">{sportName}</span> Game</h3>
        </div>
        {renderSubStep()}
    </div>
  );
}
