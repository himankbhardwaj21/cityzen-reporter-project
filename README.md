# CityZen Reporter

Smart Civic Issue Reporting & Public Service Platform.

## Documentation
- [Project Synopsis](./docs/synopsis.md) - Formal report covering objectives, methodology, and results.
- [Backend Specification](./docs/backend.json) - Data model and Firestore structure.

## Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Database**: Firebase Cloud Firestore (Real-time NoSQL)
- **Auth**: Firebase Authentication
- **AI Engine**: Genkit with Google Gemini 2.5 Flash
- **Styling**: Tailwind CSS + ShadCN UI
- **Maps**: Pigeon Maps (OpenStreetMap)

## APIs & Services Used
To explain how this project works, here are the primary APIs and services involved:

### 1. Google Gemini API (via Genkit)
- **Purpose**: The "Intelligence" of the app.
- **Usage**: When a citizen uploads a photo, the app calls the Gemini 2.5 Flash model. It performs visual analysis to identify the issue (e.g., "Is this a pothole?"), suggests the correct government department, and predicts the severity.

### 2. Firebase SDK / APIs
- **Authentication**: Manages secure login for Citizens and Admins.
- **Cloud Firestore**: A real-time database API that pushes updates to the dashboard instantly without requiring a page refresh.

### 3. OpenStreetMap (OSM) Tile API
- **Usage**: Integrated via the `pigeon-maps` library.
- **Purpose**: Provides the map tiles for the "Map View" and "System Map" without requiring a paid Google Maps API key.

### 4. Browser Web APIs
- **Geolocation API**: Used in the Map View to center the map on the user's current physical location.
- **Canvas & File API**: Used in the reporting flow to compress and resize images client-side before they are sent to the AI and database.

## Getting Started
To get started, take a look at `src/app/page.tsx`.
