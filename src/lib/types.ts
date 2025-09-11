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
  totalCost: number;
  bankDetails: string;
  status: 'upcoming' | 'full' | 'in-progress' | 'completed' | 'cancelled';
  scoringType: 'individual' | 'team';
  createdAt?: any; // serverTimestamp
  participants: string[]; // Array of user UIDs
  maxParticipants: number;
  matchType: 'public' | 'private';
  pmsEnabled: boolean;
  skillLevel: string;
  isPublicAndUpcoming?: boolean; // For Firestore queries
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
  attendanceStatus: 'present' | 'absent' | 'pending';
  score?: number;
  team?: 'A' | 'B' | null; 
  status: 'confirmed' | 'waitlisted';
  paymentStatus: 'paid' | 'unpaid' | 'waived';
  protectionPaid: boolean;
}

export interface ChatMessage {
  id: string; // Document ID
  senderId: string;
  senderName: string;
  message: string;
  timestamp: any; // serverTimestamp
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
