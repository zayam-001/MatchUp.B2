
'use client';

import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Minus, Plus, X } from "lucide-react";
import { sportsWithPositions } from "@/lib/onboarding-data";
import { Card } from "./ui/card";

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

    const handleRemoveRole = (role: string) => {
        onRolesChange({ ...roles, [role]: 0 });
    };
    
    if (availableRoles.length === 0) return null;

    // Special case for single-player-type sports (Padel, Tennis, etc.)
    if (availableRoles.length === 1 && availableRoles[0] === 'Player') {
        const role = 'Player';
        const count = roles[role] || 0;
        return (
             <Card className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                    <Label htmlFor={`role-${role}`} className="font-medium">{`Other Players`}</Label>
                    <div className="flex items-center gap-2">
                        <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleRemoveRole(role)} disabled={disabled}>
                            <X className="h-4 w-4" />
                        </Button>
                        <Button type="button" variant="outline" size="icon" className="h-7 w-7" onClick={() => handleRoleCountChange(role, -1)} disabled={disabled}>
                            <Minus className="h-4 w-4" />
                        </Button>
                        <span className="text-center w-6 font-medium">{count}</span>
                        <Button type="button" variant="outline" size="icon" className="h-7 w-7" onClick={() => handleRoleCountChange(role, 1)} disabled={disabled}>
                            <Plus className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </Card>
        )
    }

    // Default case for multi-position sports
    return (
        <Card className="p-4 space-y-2">
            {availableRoles.map(role => {
                const count = roles[role] || 0;
                return (
                    <div key={role} className="flex items-center justify-between">
                        <Label htmlFor={`role-${role}`} className="font-medium">{role}</Label>
                        <div className="flex items-center gap-2">
                            <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleRemoveRole(role)} disabled={disabled}>
                                <X className="h-4 w-4" />
                            </Button>
                            <Button type="button" variant="outline" size="icon" className="h-7 w-7" onClick={() => handleRoleCountChange(role, -1)} disabled={disabled}>
                                <Minus className="h-4 w-4" />
                            </Button>
                            <span className="text-center w-6 font-medium">{count}</span>
                            <Button type="button" variant="outline" size="icon" className="h-7 w-7" onClick={() => handleRoleCountChange(role, 1)} disabled={disabled}>
                                <Plus className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                );
            })}
        </Card>
    );
}
