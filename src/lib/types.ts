export type User = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  skillLevel: 'Beginner' | 'Intermediate' | 'Advanced' | 'Pro';
};

export type Match = {
  id: string;
  sport: string;
  city: string;
  skillLevel: 'Beginner' | 'Intermediate' | 'Advanced' | 'Pro' | 'All Levels';
  date: string;
  time: string;
  venue: string;
  participants: User[];
  maxParticipants: number;
};
