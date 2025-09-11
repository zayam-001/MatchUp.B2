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
}

export interface Match {
  id: string; // Document ID
  creatorId: string;
  sport: string;
  venue: string;
  time: any; // serverTimestamp
  totalCost: number;
  bankDetails: string;
  status: 'open' | 'in-progress' | 'completed';
  scoringType: 'individual' | 'team';
  createdAt: any; // serverTimestamp
}

export interface JoinRequest {
  id: string; // Document ID
  playerId: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: any; // serverTimestamp
  expiresAt: any; // serverTimestamp
}

export interface Participant {
  id: string; // Document ID, should be the same as playerId
  playerId: string;
  attendance: 'present' | 'absent';
  score: number;
  team: 'A' | 'B' | null; // Null for individual scoring
}

export interface ChatMessage {
  id: string; // Document ID
  senderId: string;
  message: string;
  createdAt: any; // serverTimestamp
}
