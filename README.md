# Midwest Star Group Web

A workforce management application for truck drivers at Midwest Star Group. Employees can view their daily shift schedules, complete routine vehicle inspection checklists, and track earnings from completed categories.

## Features

- **Shift Scheduling**: View daily shift schedules
- **Vehicle Inspections**: Complete routine truck inspection checklists for each shift
- **Earnings Tracking**: Track earnings from completed inspection categories (paid via regular paychecks)
- **Admin Dashboard**: Manage employee schedules, monitor inspection compliance, and mark earnings as paid
- **PWA Support**: Installable on mobile devices (Add to Homescreen)
- **Account Management**: User registration, login, and account deletion

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS, DaisyUI
- **State Management**: Redux Toolkit
- **Routing**: React Router v7
- **Backend**: Firebase (Authentication, Firestore, Storage, Cloud Functions)
- **Icons**: Lucide React
- **Calendar**: React Big Calendar, React Day Picker
- **Charts**: Recharts

## Installation

```bash
# Clone the repository
git clone <repository-url>
cd midwest-start-group-web

# Install dependencies
npm install
```

## Running the Application

### Development

```bash
npm run dev
```

The app will run on `http://localhost:5173` and automatically use the **dev Firebase project**.

### Production Build

```bash
npm run build
npm run preview
```

### Deployment to Vercel

The app is configured for deployment to Vercel with two environments:

- **Dev**: `https://midwest-star-group-web-dev.vercel.app` → Uses dev Firebase project
- **Prod**: `https://midwest-star-group-web.vercel.app` → Uses prod Firebase project

## Firebase Configuration

The app automatically switches between Firebase projects based on the hostname:

| Environment | URL                                     | Firebase Project             |
| ----------- | --------------------------------------- | ---------------------------- |
| Development | `localhost`                             | `midwest-star-group-web-dev` |
| Dev Vercel  | `midwest-star-group-web-dev.vercel.app` | `midwest-star-group-web-dev` |
| Production  | `midwest-star-group-web.vercel.app`     | `midwest-start-group`        |

Firebase config is in `firebase-config.js`. No environment variables needed.

## Firebase Functions

The project includes scheduled Cloud Functions in the `functions/` directory:

- `updateCategoriesAtMidnight` - Copies categories to user-categories at midnight
- `updateQuestionsAtMidnight` - Copies questions to user-questions at midnight
- `updateUserEarnings` - Processes user earnings from completed shifts
- `processDailyShifts` - Moves completed shifts to past-schedule

### Deploying Functions

```bash
cd functions

# Deploy to dev project
firebase use dev
firebase deploy --only functions

# Deploy to prod project
firebase use prod
firebase deploy --only functions
```

### Functions Requirements

- Firebase project must be on **Blaze (pay-as-you-go)** plan
- Required APIs: Cloud Functions, Cloud Build, Artifact Registry, Cloud Scheduler, Eventarc, Pub/Sub, Cloud Run

### Dynamic Schedule Configuration

The scheduled functions now read their run time from Firestore instead of using a hard-coded cron string.

Create or update the Firestore document:

- Collection: `app-config`
- Document ID: `schedule`

Example fields:

```json
{
  "cron": "20 17 * * *",
  "scheduledTime": "17:20",
  "timeZone": "America/Toronto"
}
```

Notes:

- `scheduledTime` takes priority if present.
- The functions poll every 5 minutes and only execute once per day at the configured time.
- If the document is missing, the default schedule is used.

## Project Structure

```
midwest-start-group-web/
├── public/                 # Static assets (manifest, service worker)
├── src/
│   ├── components/         # React components
│   ├── context/            # React contexts
│   ├── hooks/              # Custom hooks
│   ├── store/              # Redux store and slices
│   ├── App.jsx             # Main app component with routing
│   └── main.jsx            # Entry point
├── functions/              # Firebase Cloud Functions
│   ├── functions/
│   │   └── index.js       # Function definitions
│   ├── firebase.json       # Firebase config
│   └── .firebaserc         # Project aliases
├── firebase-config.js      # Firebase client config
└── package.json            # Dependencies
```

## Authentication

The app uses Firebase Authentication with Email/Password provider. Users must be registered by an admin to access the application.

## Firestore Security Rules

Current rules require authentication for all operations:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write, delete: if request.auth != null;
    }
  }
}
```

## PWA Setup

The app is configured as a Progressive Web App with:

- `manifest.json` - App manifest for installation
- `sw.js` - Service worker for offline support
- Custom "Add to Homescreen" component for iOS/Android

## License

Private project for Midwest Star Group.
Managed By,

- Hetchit Team - Hetchit Solutions
