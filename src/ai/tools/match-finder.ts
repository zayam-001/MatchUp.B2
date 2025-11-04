
'use server';
/**
 * @fileOverview A Genkit tool for finding public matches in Firestore.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { collection, query, where, getDocs, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Match } from '@/lib/types';

export const findMatchesTool = ai.defineTool(
  {
    name: 'findMatches',
    description: 'Finds available public matches based on sport, city, or other criteria. Returns a list of matches with their details.',
    inputSchema: z.object({
      sport: z.string().optional().describe('The sport to filter by (e.g., Padel, Cricket).'),
      city: z.string().optional().describe('The city to filter by (e.g., Karachi, Lahore).'),
    }),
    outputSchema: z.array(
        z.object({
            id: z.string(),
            sportName: z.string(),
            venue: z.string().optional(),
            location: z.string(),
            dateTime: z.string(),
            skillLevel: z.string(),
        })
    ),
  },
  async (input) => {
    console.log(`[findMatchesTool] Searching for matches with input:`, input);

    const matchCollection = collection(db, 'matches');
    
    // Base query for public, upcoming matches
    const queryConstraints = [
        where('isPublic', '==', true),
        where('status', '==', 'upcoming')
    ];

    if (input.sport) {
      queryConstraints.push(where('sportName', '==', input.sport));
    }
    if (input.city) {
      queryConstraints.push(where('location', '==', input.city));
    }
    
    const q = query(matchCollection, ...queryConstraints);
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        return [];
    }

    const matches = querySnapshot.docs.map(doc => {
      const data = doc.data() as Match;
      // Ensure dateTime is a string
      let dateTimeStr = data.dateTime;
      if (data.dateTime instanceof Timestamp) {
        dateTimeStr = data.dateTime.toDate().toISOString();
      }
      return {
        id: doc.id,
        sportName: data.sportName,
        venue: data.venue,
        location: data.location,
        dateTime: dateTimeStr,
        skillLevel: data.skillLevel,
      };
    });
    
    console.log(`[findMatchesTool] Found ${matches.length} matches.`);
    return matches;
  }
);
