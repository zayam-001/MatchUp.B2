import type { User, Match, LeaderboardProfile } from './types';

export const users: User[] = [
  { id: '1', name: 'Alex Johnson', email: 'alex@example.com', avatarUrl: 'https://placehold.co/100x100.png', skillLevel: 'Intermediate', "data-ai-hint": "profile person" },
  { id: '2', name: 'Maria Garcia', email: 'maria@example.com', avatarUrl: 'https://placehold.co/100x100.png', skillLevel: 'Advanced', "data-ai-hint": "profile person" },
  { id: '3', name: 'James Smith', email: 'james@example.com', avatarUrl: 'https://placehold.co/100x100.png', skillLevel: 'Beginner', "data-ai-hint": "profile person" },
  { id: '4', name: 'Priya Patel', email: 'priya@example.com', avatarUrl: 'https://placehold.co/100x100.png', skillLevel: 'Pro', "data-ai-hint": "profile person" },
];

export const matches: Match[] = [
  {
    id: '1',
    creatorId: '1',
    sport: 'Tennis',
    city: 'New York',
    skillLevel: 'Intermediate',
    date: '2024-08-15',
    time: '18:00',
    venue: 'Central Park Tennis Courts',
    participants: [users[0], users[1]],
    maxParticipants: 4,
    matchType: 'public',
    pmsEnabled: true,
  },
  {
    id: '2',
    creatorId: '2',
    sport: 'Soccer',
    city: 'Los Angeles',
    skillLevel: 'All Levels',
    date: '2024-08-16',
    time: '19:30',
    venue: 'Griffith Park Soccer Field',
    participants: [users[2], users[3], users[0]],
    maxParticipants: 12,
    matchType: 'public',
  },
  {
    id: '3',
    creatorId: '3',
    sport: 'Basketball',
    city: 'Chicago',
    skillLevel: 'Advanced',
    date: '2024-08-17',
    time: '17:00',
    venue: 'Jackson Park Courts',
    participants: [users[1]],
    maxParticipants: 10,
    matchType: 'public',
  },
  {
    id: '4',
    creatorId: '2',
    sport: 'Tennis',
    city: 'New York',
    skillLevel: 'Beginner',
    date: '2024-07-18',
    time: '10:00',
    venue: 'Prospect Park Tennis Center',
    participants: [users[2]],
    maxParticipants: 4,
    matchType: 'public',
  },
  {
    id: '5',
    creatorId: '2',
    sport: 'Pickleball',
    city: 'Austin',
    skillLevel: 'Intermediate',
    date: '2024-08-20',
    time: '09:00',
    venue: 'Zilker Park Pickleball Courts',
    participants: [users[0], users[3]],
    maxParticipants: 4,
    matchType: 'public',
  },
  {
    id: '6',
    creatorId: '1',
    sport: 'Padel',
    city: 'Lahore',
    skillLevel: 'Intermediate',
    date: '2024-07-25',
    time: '19:00',
    venue: 'Padel Club Lahore',
    participants: [users[1], users[3]],
    maxParticipants: 4,
    matchType: 'public',
    pmsEnabled: true,
  },
  {
    id: '7',
    creatorId: '1',
    sport: 'Cricket',
    city: 'Karachi',
    skillLevel: 'All Levels',
    date: '2024-09-01',
    time: '15:00',
    venue: 'National Stadium',
    participants: [users[0], users[2]],
    maxParticipants: 22,
    matchType: 'private',
    pmsEnabled: false,
  },
  {
    id: '8',
    creatorId: '1',
    sport: 'Snooker',
    city: 'Lahore',
    skillLevel: 'Pro',
    date: '2024-08-28',
    time: '21:00',
    venue: 'Lahore Gymkhana',
    participants: [users[0]],
    maxParticipants: 2,
    matchType: 'private',
    pmsEnabled: true,
  }
];

export const currentUser: User = users[0];

export const userEngagementHistory = `
- Joined 'Intermediate Tennis' in New York on 2024-07-20.
- Viewed 'Advanced Basketball' in Chicago.
- Searched for 'Tennis' in 'New York'.
- Often plays on weekday evenings.
- Skill level is Intermediate, but has shown interest in Advanced matches.
`;

export const availableMatchesForAI = JSON.stringify(matches.map(m => ({ sport: m.sport, city: m.city, skillLevel: m.skillLevel, date: m.date, time: m.time, venue: m.venue, currentParticipants: m.participants.length, maxParticipants: m.maxParticipants })), null, 2);

export const leaderboardProfiles: LeaderboardProfile[] = [
  {
    id: 'sporty-sarah-uid',
    displayName: 'Sporty Sarah',
    avatarUrl: 'https://placehold.co/100x100.png',
    skillLevel: 'Pro',
    wins: 25,
    attendanceRate: 0.98,
    matchesPlayed: 30,
    loyaltyScore: 0.9,
    homeVenue: 'Community Sports Center',
  },
  {
    id: 'zayam-jestfit-uid', 
    displayName: 'Zayam Jestfit',
    avatarUrl: 'https://placehold.co/100x100.png',
    skillLevel: 'Intermediate',
    wins: 15,
    attendanceRate: 0.95,
    matchesPlayed: 20,
    loyaltyScore: 0.8,
    homeVenue: 'Sports Plex Arena',
  },
  {
    id: 'alex-j-uid',
    displayName: 'Alex Johnson',
    avatarUrl: 'https://placehold.co/100x100.png',
    skillLevel: 'Intermediate',
    wins: 12,
    attendanceRate: 0.90,
    matchesPlayed: 18,
    loyaltyScore: 0.85,
    homeVenue: 'City Courts',
  },
];
