
'use client';

import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Minus, Plus } from "lucide-react";

export const sportsWithPositions: Record<string, string[]> = {
    "Football": ["Goalkeeper", "Defender", "Midfielder", "Forward"],
    "Cricket": ["Batsman", "Bowler", "All-rounder", "Wicketkeeper"],
    "Basketball": ["Point Guard", "Shooting Guard", "Small Forward", "Power Forward", "Center"],
    "Padel": ["Player"],
    "Tennis": ["Player"],
    "Badminton": ["Player"],
    "Table Tennis": ["Player"],
    "Pickleball": ["Player"],
    "Snooker": ["Player"],
};

interface RoleSelectorProps {
    sport: string;
    roles: Record<string, number>;
    onRolesChange: (newRoles: Record<string, number>) => void;
    disabled?: boolean;
}

export function RoleSelector({ sport, roles, onRolesChange, disabled }: RoleSelectorProps) {
    const availableRoles = sportsWithPositions[sport] || [];

    const handleRoleCountChange = (role: string, delta: number) => {
        const currentCount = roles[role] || 0;
        const newCount = Math.max(0, currentCount + delta); // Prevent negative counts
        onRolesChange({ ...roles, [role]: newCount });
    };
    
    if (availableRoles.length === 0) return null;

    // Special case for single-player-type sports (Padel, Tennis, etc.)
    if (availableRoles.length === 1 && availableRoles[0] === 'Player') {
        const role = 'Player';
        const count = roles[role] || 0;
        return (
             <div className="space-y-2">
                <div className="flex items-center justify-between p-2 border rounded-md">
                    <Label htmlFor={`role-${role}`} className="font-medium">{`Other Players`}</Label>
                    <div className="flex items-center gap-2">
                        <Button type="button" variant="outline" size="icon" className="h-7 w-7" onClick={() => handleRoleCountChange(role, -1)} disabled={disabled}>
                            <Minus className="h-4 w-4" />
                        </Button>
                        <Input
                            id={`role-${role}`}
                            type="number"
                            value={count}
                            onChange={(e) => onRolesChange({ ...roles, [role]: Math.max(0, parseInt(e.target.value, 10) || 0) })}
                            className="w-16 h-8 text-center"
                            disabled={disabled}
                            min="0"
                        />
                        <Button type="button" variant="outline" size="icon" className="h-7 w-7" onClick={() => handleRoleCountChange(role, 1)} disabled={disabled}>
                            <Plus className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>
        )
    }

    // Default case for multi-position sports
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {availableRoles.map(role => {
                const count = roles[role] || 0;
                return (
                    <div key={role} className="flex items-center justify-between p-2 border rounded-md">
                        <Label htmlFor={`role-${role}`} className="font-medium">{role}</Label>
                        <div className="flex items-center gap-2">
                            <Button type="button" variant="outline" size="icon" className="h-7 w-7" onClick={() => handleRoleCountChange(role, -1)} disabled={disabled}>
                                <Minus className="h-4 w-4" />
                            </Button>
                            <Input
                                id={`role-${role}`}
                                type="number"
                                value={count}
                                onChange={(e) => onRolesChange({ ...roles, [role]: Math.max(0, parseInt(e.target.value, 10) || 0) })}
                                className="w-16 h-8 text-center"
                                disabled={disabled}
                                min="0"
                            />
                            <Button type="button" variant="outline" size="icon" className="h-7 w-7" onClick={() => handleRoleCountChange(role, 1)} disabled={disabled}>
                                <Plus className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

