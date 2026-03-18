# MindfulAI - AI Mental Health Companion

A comprehensive AI-powered mental health companion web application built with Next.js, Firebase, and OpenAI.

## Features

- **Daily Emotional Check-ins** - Track your mood daily with beautiful, intuitive UI
- **Mood Tracking & Prediction** - Visualize mood patterns and get AI-powered predictions
- **AI Journaling** - Write journal entries with AI-generated prompts and emotion analysis
- **Therapy Exercises** - Guided breathing, meditation, grounding, and relaxation exercises
- **AI Chat Companion** - 24/7 emotional support from a compassionate AI
- **SOS Support** - Quick access to crisis resources and calming exercises

## Tech Stack

- **Frontend**: Next.js 16, React 19, Tailwind CSS 4, Framer Motion
- **UI Components**: shadcn/ui, Radix UI, Lucide Icons
- **Backend**: Next.js API Routes
- **Database**: Firebase Firestore
- **Authentication**: Firebase Auth (Email/Password + Google)
- **AI**: OpenAI GPT-4o-mini

## Getting Started

### Prerequisites

- Node.js 20+
- npm or yarn
- Firebase account
- OpenAI API key

### Installation

1. Clone the repository:
```bash
git clone https://github.com/Jino-X/ai-mental-health-companion.git
cd ai-mental-health-companion
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp env.example .env.local
```

4. Configure your `.env.local` file with your credentials:
```env
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key
```

5. Set up Firebase:
   - Create a new Firebase project at [Firebase Console](https://console.firebase.google.com)
   - Enable Authentication (Email/Password and Google providers)
   - Create a Firestore database
   - Copy your Firebase config to `.env.local`

6. Run the development server:
```bash
npm run dev
```

7. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Firebase Firestore Structure

```
users/
  {userId}/
    - name
    - email
    - createdAt
    - preferences

moods/
  {moodId}/
    - userId
    - mood
    - note
    - createdAt

journals/
  {journalId}/
    - userId
    - title
    - content
    - emotionAnalysis
    - createdAt

chats/
  {chatId}/
    - userId
    - role
    - content
    - createdAt
```

## Firestore Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /moods/{moodId} {
      allow read, write: if request.auth != null && resource.data.userId == request.auth.uid;
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
    }
    match /journals/{journalId} {
      allow read, write: if request.auth != null && resource.data.userId == request.auth.uid;
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
    }
    match /chats/{chatId} {
      allow read, write: if request.auth != null && resource.data.userId == request.auth.uid;
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
    }
  }
}
```

## Project Structure

```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   └── signup/
│   ├── (dashboard)/
│   │   └── dashboard/
│   │       ├── chat/
│   │       ├── exercises/
│   │       ├── journal/
│   │       ├── mood/
│   │       ├── settings/
│   │       └── sos/
│   ├── api/
│   │   ├── chat/
│   │   ├── emotion/
│   │   ├── exercises/
│   │   ├── journal/
│   │   └── mood/
│   ├── globals.css
│   ├── layout.js
│   └── page.js
├── components/
│   ├── layout/
│   │   └── Sidebar.jsx
│   └── ui/
│       ├── avatar.jsx
│       ├── button.jsx
│       ├── card.jsx
│       ├── dialog.jsx
│       ├── input.jsx
│       ├── label.jsx
│       ├── progress.jsx
│       ├── tabs.jsx
│       ├── textarea.jsx
│       ├── toast.jsx
│       └── toaster.jsx
├── context/
│   └── AuthContext.js
├── hooks/
│   └── use-toast.js
└── lib/
    ├── firebase.js
    ├── openai.js
    └── utils.js
```

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import the project in [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy

### Other Platforms

The app can be deployed to any platform that supports Next.js:
- Netlify
- AWS Amplify
- Railway
- Render

## Important Notes

- **This app is not a substitute for professional mental health care.** If you're in crisis, please contact a mental health professional or call 988 (Suicide & Crisis Lifeline in the US).
- User data is stored securely in Firebase with proper security rules.
- AI responses are generated by OpenAI and should be used for emotional support only.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
