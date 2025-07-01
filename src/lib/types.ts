export type User = {
  id: string;
  name: string | null;
  email: string | null;
  avatarUrl: string | null;
  skillLevel?: 'Beginner' | 'Intermediate' | 'Advanced' | 'Pro' | 'National';
  "data-ai-hint"?: string;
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

export type Venue = {
  id: string;
  name: string;
  city: string;
  area: string;
  rating: number;
  sports: string[];
  courts: Court[];
  imageUrl: string;
};

export type Court = {
  id: string;
  name: string;
  pricePerHour: number;
};
