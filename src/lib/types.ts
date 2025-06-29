export type User = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  skillLevel: 'Beginner' | 'Intermediate' | 'Advanced' | 'Pro' | 'National';
};

export type Match = {
  id: string;
  creatorId?: string;
  sport: string;
  city: string;
  skillLevel: 'Beginner' | 'Intermediate' | 'Advanced' | 'Pro' | 'National' | 'All Levels';
  date: string;
  time: string;
  venue: string;
  participants: User[];
  maxParticipants: number;
  matchType?: 'public' | 'private';
  duration?: number;
  pmsEnabled?: boolean;
};

export type LeaderboardProfile = {
  id: string;
  displayName: string;
  avatarUrl: string;
  skillLevel: 'Beginner' | 'Intermediate' | 'Advanced' | 'Pro' | 'National';
  wins: number;
  attendanceRate: number;
  matchesPlayed: number;
  loyaltyScore: number;
  homeVenue: string;
};
