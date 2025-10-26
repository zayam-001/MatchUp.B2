
// From docs/backend.json

export interface User {
    id: string;
    displayName: string;
    city: string;
    overallSkillLevel: string;
    gender: string;
    email: string;
    photoUrl: string;
    zenixCoachEnabled: boolean;
    profileComplete: boolean;
    createdAt: any; // serverTimestamp
    updatedAt: any; // serverTimestamp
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
    creatorId: string;
    creator?: User;
    sportName: string;
    location: string;
    dateTime: string; // ISO string
    skillLevel: string;
    isPublic: boolean;
    createdAt: any; // serverTimestamp
    venue: string;
    requiredTags: string[];
    description: string;
    status: 'upcoming' | 'completed' | 'cancelled' | 'full';
    maxParticipants: number;
    participants: string[]; // array of user IDs
}

export interface Participant {
    id: string; // Corresponds to userId
    userId: string;
    matchId: string;
    user?: User;
    match?: Match;
    joinedAt: any; // serverTimestamp
    status: 'confirmed' | 'cancelled';
}

export interface Review {
    id: string;
    matchId: string;
    reviewedPlayerId: string;
    reviewerId: string;
    reviewer?: User;
    reviewedPlayer?: User;
    match?: Match;
    rating: number;
    createdAt: any; // serverTimestamp
    positiveSkillTags: string[];
    comment: string;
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

export interface TrainingPlan {
    id: string;
    sportDetailId: string;
    userId: string;
    user?: User;
    sportDetail?: SportDetail;
    name: string;
    description: string;
    startDate: string; // ISO date string
    endDate: string; // ISO date string
    goal: string;
    status: 'active' | 'completed' | 'archived';
}

export interface WorkoutSession {
    id: string;
    trainingPlanId: string;
    trainingPlan?: TrainingPlan;
    date: string; // ISO date string
    exercises: string;

    durationMinutes: number;
    notes: string;
    completionStatus: 'pending' | 'completed' | 'skipped';
}

export interface DietRecommendation {
    id: string;
    userId: string;
    user?: User;
    title: string;
    description: string;
    mealPlan: string;
    dietaryRestrictions: string;
    createdAt: any; // serverTimestamp
}

export interface PerformanceMetric {
    id: string;
    sportDetailId: string;
    userId: string;
    user?: User;
    sportDetail?: SportDetail;
    date: string; // ISO date string
    metricName: string;
    value: string;
    unit: string;
    notes: string;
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
