

// From docs/backend.json - Aligned with PRD v1.1

export interface User {
    id: string; // Corresponds to Firebase Auth uid
    uid: string;
    name: string;
    sport?: string; // preferred_sport
    skill_level?: string;
    city?: string;
    email?: string;
    photoURL?: string;
    profileComplete: boolean;
    hasPendingReviews?: boolean;
    createdAt?: any; // serverTimestamp
    updatedAt?: any; // serverTimestamp
}

export type UserProfile = User;


export interface SportDetail {
    id: string;
    userId: string;
    user?: User;
    sportName: string;
    proficiencyLevel: string;
    experience: number;
    skillTags: string[];
}

export interface Match {
    id: string;
    match_id: string;
    creator_id: string;
    creator?: User;
    sport: string;
    location: string;
    date_time: string; // ISO string
    total_price?: number;
    per_player_share?: number;
    required_skill?: string;
    is_public: boolean;
    createdAt?: any; // serverTimestamp
    venue?: string;
    court_no?: string;
    description?: string;
    status: 'active' | 'completed' | 'cancelled' | 'expired';
    maxParticipants?: number;
    players: { name: string, user_id: string }[];
    participants: string[]; // Legacy, for compatibility with older code. Should be phased out.
}

export interface Participant {
    id: string; // Corresponds to userId
    user_id: string;
    name: string;
}

export interface Review {
    id: string;
    match_id: string;
    reviewed_player_id: string;
    reviewer_id: string;
    reviewer?: User;
    reviewedPlayer?: User;
    match?: Match;
    rating: number;
    createdAt: any; // serverTimestamp
    skill_tag: string;
    comment?: string;
}

export interface ChatMessage {
    id: string;
    matchId: string;
    userId: string;
    user?: User;
    match?: Match;
    message: string;
    sentAt: any; // serverTimestamp
}

export interface TeamRequest {
    id: string;
    user_id: string;
    team_id: string;
    status: 'pending' | 'approved' | 'rejected';
}


// UI-specific types, not from backend.json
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
