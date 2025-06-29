# **App Name**: MatchUp MVP

## Core Features:

- Authentication: Allow users to sign up and log in using email and password authentication. This reads the authentication configuration settings provided by the user.
- Match Listings: Display a list of available matches based on sport, city, and skill level, which reads configuration info specified by the user.
- Match Details: Allow users to view details of a specific match, including date, time, venue, and participants, which are derived from the configuration provided by the user.
- User Profiles: Enable users to view their profile, including personal information, skill level, and match history; the profile reads a firebase collection that the user configured.
- Hosting Configuration: Allow users to configure Firebase Hosting to serve the React application from the `build` or `dist` directory (configured by the user).
- Smart Recommendations: Based on past user engagement patterns, a tool will determine the appropriate venues/matches a player will likely engage with.

## Style Guidelines:

- Primary color: Vibrant blue (#29ABE2) to represent activity, trust, and connection, which suits a B2C player application that needs a user's trust.
- Background color: Light gray (#F5F5F5) to provide a clean and modern backdrop, which gives prominence to content without causing eye strain.
- Accent color: Electric purple (#8E24AA) to highlight interactive elements and call-to-action buttons, to draw the user's eye in the intended direction.
- Body font: 'PT Sans' (sans-serif) for a clean and readable user interface.
- Headline font: 'Space Grotesk' (sans-serif) providing a touch of modern flair, optimized for headers
- Use flat, minimalist icons to represent different sports and activities. The colors should complement the primary color scheme.
- Maintain a clean and organized layout with ample spacing to enhance readability and reduce visual clutter.
- Incorporate subtle animations and transitions to provide feedback on user interactions and improve the overall user experience.