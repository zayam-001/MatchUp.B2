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
  time: any; // Can be a Date object on the client, and a serverTimestamp on the server
  totalCost: number;
  bankDetails: string;
  status: 'open' | 'in-progress' | 'completed' | 'cancelled';
  scoringType: 'individual' | 'team';
  createdAt: any; // serverTimestamp
  participants: string[]; // Array of user UIDs
  maxParticipants: number;
}

export interface JoinRequest {
  id: string; // Document ID
  playerId: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: any; // serverTimestamp
  expiresAt: any; // serverTimestamp
}

export interface Participant {
  userId: string; // Document ID, should be the same as playerId
  displayName: string;
  joinedAt: any; // serverTimestamp
  attendance: 'present' | 'absent' | 'pending';
  score?: number;
  team?: 'A' | 'B' | null; // Null for individual scoring
}

export interface ChatMessage {
  id: string; // Document ID
  senderId: string;
  senderName: string;
  message: string;
  timestamp: any; // serverTimestamp
}
