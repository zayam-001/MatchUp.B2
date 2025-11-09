import type { Venue } from './types';

export const venues: Venue[] = [
  // Islamabad Venues
  {
    id: 'venue-isb-1',
    name: 'Islamabad Sports Complex',
    city: 'Islamabad',
    area: 'F-6',
    rating: 4.8,
    sports: ['Padel', 'Tennis', 'Table Tennis', 'Badminton', 'Snooker'],
    courts: [
      { id: 'isc-padel-1', name: 'Padel Court 1', pricePerHour: 3000 },
      { id: 'isc-tennis-1', name: 'Tennis Court A', pricePerHour: 2500 },
      { id: 'isc-tt-1', name: 'Table Tennis Hall', pricePerHour: 1000 },
    ],
    imageUrl: 'https://i.ibb.co/LQrLz87/darius-soodmand-d-S-Tmv-D-I0-A-unsplash.jpg',
    imageHint: 'sports complex',
  },
  {
    id: 'venue-isb-2',
    name: 'The Arena',
    city: 'Islamabad',
    area: 'E-11',
    rating: 4.5,
    sports: ['Football', 'Cricket'],
    courts: [
      { id: 'arena-futsal-1', name: 'Futsal Pitch 1', pricePerHour: 5000 },
      { id: 'arena-cricket-1', name: 'Indoor Net 1', pricePerHour: 4000 },
    ],
    imageUrl: 'https://i.ibb.co/G0sJdvZ/noah-guel-8-So-Vb-C5h-PA-unsplash.jpg',
    imageHint: 'futsal pitch',
  },
  // Karachi Venues
  {
    id: 'venue-khi-1',
    name: 'Karachi Padel Club',
    city: 'Karachi',
    area: 'DHA Defence',
    rating: 4.9,
    sports: ['Padel', 'Pickleball'],
    courts: [
      { id: 'kpc-padel-1', name: 'Center Court', pricePerHour: 3500 },
      { id: 'kpc-pickle-1', name: 'Pickleball Court', pricePerHour: 2000 },
    ],
    imageUrl: 'https://i.ibb.co/VvZg3dM/valerie-yermolaieva-Vb-AEJ2h-S-HE-unsplash.jpg',
    imageHint: 'padel court',
  },
  {
    id: 'venue-khi-2',
    name: 'United Sports',
    city: 'Karachi',
    area: 'Gulshan-e-Iqbal',
    rating: 4.2,
    sports: ['Football', 'Cricket'],
    courts: [
        { id: 'us-football-1', name: 'Main Pitch', pricePerHour: 6000 },
        { id: 'us-cricket-1', name: 'Net Practice A', pricePerHour: 3000 },
    ],
    imageUrl: 'https://i.ibb.co/hR08G9B/izuddin-helmi-adnan-Kj-A-kx-M-OODw-unsplash.jpg',
    imageHint: 'football stadium',
  },
  // Lahore Venues
  {
    id: 'venue-lhr-1',
    name: 'Lahore Gymkhana',
    city: 'Lahore',
    area: 'Gulberg',
    rating: 4.7,
    sports: ['Tennis', 'Badminton', 'Snooker', 'Cricket'],
    courts: [
        { id: 'lg-tennis-1', name: 'Clay Court 1', pricePerHour: 2800 },
        { id: 'lg-snooker-1', name: 'Billiards Room', pricePerHour: 1500 },
    ],
    imageUrl: 'https://i.ibb.co/zX52W49/aditya-joshi-t-K4-Tf-L-P2-A-unsplash.jpg',
    imageHint: 'tennis court',
  },
   {
    id: 'venue-lhr-2',
    name: 'Model Town Padel',
    city: 'Lahore',
    area: 'Model Town',
    rating: 4.6,
    sports: ['Padel'],
    courts: [
        { id: 'mtp-padel-1', name: 'Court Alpha', pricePerHour: 3200 },
        { id: 'mtp-padel-2', name: 'Court Beta', pricePerHour: 3200 },
    ],
    imageUrl: 'https://i.ibb.co/yQyXWfD/andy-wod-N-i-T1i-R3o-unsplash.jpg',
    imageHint: 'padel tennis',
  },
];
