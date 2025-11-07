

// From docs/backend.json - Aligned with PRD v1.1

export interface UserProfile {
    id: string; // Corresponds to Firebase Auth uid
    uid: string;
    displayName?: string;
    email?: string; 
    photoURL?: string;
    phoneNumber?: string;
    address?: string;
    homeClubName?: string;
    homeClubLocation?: string;
    preferred_sport?: string; // Not used in onboarding v1, but in schema
    overallSkillLevel?: string;
    gender?: string;
    city?: string;
    profileComplete: boolean;
    hasPendingReviews?: boolean;
    matchPoints?: number;
    createdAt?: any; // serverTimestamp
    updatedAt?: any; // serverTimestamp
}


export interface SportDetail {
    id: string;
    userId: string;
    user?: UserProfile;
    sportName: string;
    proficiencyLevel: string;
    experience: number;
    skillTags: string[];
}

export interface Match {
    id: string;
    creatorId: string;
    creator?: UserProfile;
    sportName: string;
    location: string;
    dateTime: string; // ISO string
    total_price?: number;
    per_player_share?: number;
    skillLevel: string;
    isPublic: boolean;
    matchType: 'Friendly' | 'Competitive';
    createdAt?: any; // serverTimestamp
    venue: string;
    court_no?: string;
    requiredTags?: string[];
    requiredRoles?: Record<string, number>;
    description?: string;
    status: 'upcoming' | 'completed' | 'cancelled' | 'full' | 'active' | 'expired';
    maxParticipants: number;
    participants: string[]; // Array of user UIDs
}

export interface Participant {
    id: string; // Corresponds to userId
    userId: string;
    matchId: string;
    joinedAt: any; // serverTimestamp
    status: 'confirmed' | 'cancelled';
    // User profile data (like name) will be fetched by looking up the userId in the `users` collection
}

export interface Review {
    id: string;
    matchId: string;
    reviewedPlayerId: string;
    reviewerId: string;
    reviewer?: UserProfile;
    reviewedPlayer?: UserProfile;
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
    user?: UserProfile;
    match?: Match;
    message: string;
    sentAt: any; // serverTimestamp
}

export interface TeamRequest {
    id: string;
    userId: string;
    matchId: string;
    status: 'pending' | 'approved' | 'rejected';
    createdAt: any; // serverTimestamp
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
