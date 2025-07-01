import type { User, Match, LeaderboardProfile } from './types';

// This file is now mostly empty to reflect a production environment.
// Data should be fetched from a database.

export const currentUser: User = {} as User;

export const users: User[] = [];

export const matches: Match[] = [];

export const userEngagementHistory = ``;

export const availableMatchesForAI = JSON.stringify([], null, 2);

export const leaderboardProfiles: LeaderboardProfile[] = [];
