export interface UserProfile {
  name: string;
  email: string;
  sportPreferences: string[];
  createdAt: any; // serverTimestamp
  attendanceCount: number;
  matchesPlayed: number;
  wins: number;
  losses: number;
  leaderboardPoints: number;
  profileComplete: boolean;
}

export interface Match {
  id: string; // Document ID
  creatorId: string;
  sport: string;
  venue: string;
  city: string;
  address: string;
  date: any; 
  time: string;
  duration: number;
  maxParticipants: number;
  matchType: 'public' | 'private';
  skillLevel: string;
  status: 'upcoming' | 'in-progress' | 'completed' | 'cancelled' | 'full';
  scoringType: 'individual' | 'team';
  totalCost?: number;
  bankDetails?: string;
  createdAt?: any; // serverTimestamp
  participants: string[]; // Array of user UIDs
  pmsEnabled?: boolean;
  isPublicAndUpcoming?: boolean;
}

export interface JoinRequest {
  id: string; // Document ID
  playerId: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: any; // serverTimestamp
  expiresAt: any; // serverTimestamp
}

export interface Participant {
  userId: string; 
  displayName: string;
  joinedAt: any; // serverTimestamp
  attendance: 'present' | 'absent' | 'pending';
  score?: number;
  team?: 'A' | 'B' | null; 
  paymentStatus?: 'paid' | 'unpaid';
  protectionPaid?: boolean;
  attendanceStatus?: 'pending' | 'attended';
  status?: 'confirmed' | 'pending';
}

export interface ChatMessage {
  id: string; // Document ID
  senderId: string;
  senderName: string;
  message: string;
  createdAt: any; // serverTimestamp
}

export interface User {
  id: string;
  name: string;
  avatarUrl: string;
}

export interface LeaderboardProfile {
    rank: number;
    name: string;
    matchesPlayed: number;
    wins: number;
    points: number;
    avatarUrl: string;
}

export interface Venue {
    id: string;
    name: string;
    city: string;
    area: string;
    rating: number;
    sports: string[];
    courts: {
        id: string;
        name: string;
        pricePerHour: number;
    }[];
    imageUrl: string;
    imageHint: string;
}
