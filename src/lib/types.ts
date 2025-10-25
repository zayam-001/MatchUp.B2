

export type User = {
  id: string;
  name: string | null;
  email: string | null;
  avatarUrl: string | null;
  skillLevel?: 'Beginner' | 'Skilled Beginner' | 'Lower Intermediate' | 'Intermediate' | 'Upper Intermediate' | 'Advance' | 'Expert';
  "data-ai-hint"?: string;
};

export type Match = {
  id: string;
  creatorId: string;
  sport: string;
  city: string;
  skillLevel: 'Beginner' | 'Skilled Beginner' | 'Lower Intermediate' | 'Intermediate' | 'Upper Intermediate' | 'Advance' | 'Expert' | 'All Levels';
  date: string; // Stored as ISO string
  time: string;
  venue: string;
  venueId?: string;
  courtId?: string;
  address?: string; // For new venues
  maxParticipants: number;
  matchType?: 'public' | 'private';
  duration: number;
  pmsEnabled?: boolean;
  pricePerHour?: number; // Added this from the creation flow
  status?: 'upcoming' | 'completed' | 'cancelled' | 'full';
  participants: string[]; // List of user UIDs for easy counting
  isPublicAndUpcoming?: boolean; // New field for efficient querying
  createdAt: any; // serverTimestamp
};

export type Participant = {
  userId: string;
  displayName: string;
  joinedAt: any; // serverTimestamp
  status: 'confirmed' | 'cancelled';
  paymentStatus?: 'paid' | 'unpaid';
  protectionPaid?: boolean;
  attendanceStatus?: 'pending' | 'attended' | 'no-show';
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
  imageHint: string;
};

export type Court = {
  id: string;
  name: string;
  pricePerHour: number;
};

export interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  imageHint: string;
}

export interface Store {
  id: string;
  name: string;
  imageUrl: string;
  imageHint: string;
  rating: number;
  reviewCount: number;
}
