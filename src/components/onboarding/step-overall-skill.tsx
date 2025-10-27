
'use client';

import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const SKILL_LEVELS = ['Beginner', 'Skilled Beginner', 'Lower Intermediate', 'Intermediate', 'Upper Intermediate', 'Advance', 'Expert'];

interface StepOverallSkillProps {
  formData: {
    overallSkillLevel: string;
  };
  onUpdate: (data: { overallSkillLevel: string }) => void;
}

export function StepOverallSkill({ formData, onUpdate }: StepOverallSkillProps) {
  return (
    <div className="space-y-6 animate-in fade-in-50 duration-300">
      <div>
        <h3 className="text-xl font-semibold font-headline">What's your overall skill level?</h3>
        <p className="text-muted-foreground text-sm">
          Considering all the sports you play, select the level that best describes you.
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="overallSkillLevel">Overall Skill Level</Label>
        <Select
          value={formData.overallSkillLevel}
          onValueChange={(value) => onUpdate({ overallSkillLevel: value })}
        >
          <SelectTrigger id="overallSkillLevel">
            <SelectValue placeholder="Select your overall skill level" />
          </SelectTrigger>
          <SelectContent>
            {SKILL_LEVELS.map((level) => (
              <SelectItem key={level} value={level}>
                {level}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
