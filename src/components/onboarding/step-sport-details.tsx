
'use client';

import { useState } from 'react';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { skillLevels, skillLevelDefinitions, sportSkillTags } from '@/lib/onboarding-data';
import { cn } from '@/lib/utils';
import type { SportDetail } from '@/lib/types';

interface StepSportDetailsProps {
    sportName: string;
    sportData: SportDetail;
    onUpdate: (sportName: string, field: string, value: any) => void;
}

export function StepSportDetails({ sportName, sportData, onUpdate }: StepSportDetailsProps) {
  const [hoveredLevel, setHoveredLevel] = useState<string | null>(null);
  const selectedLevelIndex = skillLevels.indexOf(sportData.proficiencyLevel);

  const tagsForSport = sportSkillTags[sportName] || sportSkillTags['Default'];

  const handleTagToggle = (tag: string) => {
    const currentTags = sportData.skillTags || [];
    const newTags = currentTags.includes(tag)
        ? currentTags.filter(t => t !== tag)
        : [...currentTags, tag];
    onUpdate(sportName, 'skillTags', newTags);
  };

  return (
    <div className="space-y-8 animate-in fade-in-50 duration-300">
      <div>
        <h3 className="text-xl font-semibold font-headline">Rate Your <span className="text-primary">{sportName}</span> Skill</h3>
        <p className="text-muted-foreground text-sm">Select a level on the scale below and choose your skill tags.</p>
      </div>
      <div className="flex flex-col items-center">
        <div className="w-full max-w-md">
          <Label className="text-center block mb-4">
            {sportData.proficiencyLevel}
          </Label>
          <div className="relative flex justify-between items-center">
            <div className="absolute top-1/2 left-0 w-full h-1 bg-border -translate-y-1/2" />
            <div 
              className="absolute top-1/2 left-0 h-1 bg-primary -translate-y-1/2 transition-all duration-300"
              style={{ width: `${(selectedLevelIndex / (skillLevels.length - 1)) * 100}%`}}
            />
            {skillLevels.map((level, index) => (
              <div
                key={level}
                className="relative z-10 flex flex-col items-center"
                onMouseEnter={() => setHoveredLevel(level)}
                onMouseLeave={() => setHoveredLevel(null)}
              >
                <button
                  type="button"
                  onClick={() => onUpdate(sportName, 'proficiencyLevel', level)}
                  className={cn(
                    "h-6 w-6 rounded-full border-2 bg-background flex items-center justify-center transition-all duration-200 hover:scale-110",
                    selectedLevelIndex >= index ? 'border-primary' : 'border-muted-foreground',
                    sportData.proficiencyLevel === level ? 'bg-primary ring-4 ring-primary/30' : ''
                  )}
                >
                  {sportData.proficiencyLevel === level && <div className="h-2 w-2 rounded-full bg-primary-foreground"/>}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 text-center text-sm text-muted-foreground min-h-[4.5rem] bg-secondary p-4 rounded-lg w-full">
            <p className="font-semibold text-foreground">{hoveredLevel || sportData.proficiencyLevel}</p>
            <p>{skillLevelDefinitions[hoveredLevel || sportData.proficiencyLevel] || 'Hover over or select a dot to see the skill level definition.'}</p>
        </div>
      </div>
      
      <div className="space-y-3">
        <Label>Select your skill tags for {sportName}</Label>
        <div className="flex flex-wrap gap-2">
            {tagsForSport.map(tag => (
                <Badge
                    key={tag}
                    variant={(sportData.skillTags || []).includes(tag) ? 'default' : 'secondary'}
                    onClick={() => handleTagToggle(tag)}
                    className="cursor-pointer text-sm"
                >
                    {tag}
                </Badge>
            ))}
        </div>
      </div>

    </div>
  );
}
