# Lumina LMS

Lumina is a full-stack learning management platform for discovering courses, tracking student progress, managing certificates, and administering the learning system.

## Features

- Browse and search courses
- Student registration, login, profiles, and saved courses
- Course enrollment and lesson learning experience
- Quiz results and course completion tracking
- Certificate generation and viewing
- Student transactions and reports
- Admin dashboards, course management, users, referrals, payouts, and reports
- MongoDB-backed API with JWT authentication
- Optional email notifications for contact and subscription workflows

## Tech Stack

**Frontend**

- React 19
- TypeScript
- Vite
- React Router
- Axios and Fetch API
- Tailwind CSS-compatible utility styling
- Recharts, Framer Motion, Lucide React, jsPDF

**Backend**

- Node.js
- Express
- MongoDB and Mongoose
- JWT authentication
- bcrypt/bcryptjs
- Multer
- Nodemailer

## Prerequisites

- Node.js 18 or newer
- npm
- MongoDB, either local or hosted

## Project Structure

```text
lumina/
├── pages/                 # Public, student, and admin pages
├── src/
│   ├── context/           # Authentication and data providers
│   ├── components/        # Reusable application components
│   └── services/          # Frontend mock/backend services
├── services/              # API service definitions
├── backend/
│   ├── routes/            # Express API routes
│   ├── models/            # Mongoose models
│   ├── middleware/        # Authentication middleware
│   ├── config/            # Database configuration
│   └── server.js          # Backend entry point
├── App.tsx                # Application routes and layouts
└── vite.config.ts         # Vite configuration
```

## Installation

Clone the project and install both application dependencies:

```bash
npm install
cd backend
npm install
cd ..
```

## Environment Variables

Create `backend/.env`:

```env
MONGO_URI=mongodb://localhost:27017/lumina
JWT_SECRET=replace_with_a_long_random_secret
PORT=5000

# Optional email configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=you@example.com
EMAIL_PASS=your_email_app_password
ADMIN_EMAIL=admin@example.com
```

An optional `GEMINI_API_KEY` can be defined in the frontend `.env.local` if an integration uses it:

```env
GEMINI_API_KEY=your_api_key
```

The frontend API currently points to:

```text
http://localhost:5000/api
```

## Run Locally

Start the backend from the `backend` directory:

```bash
cd backend
npm run dev
```

In another terminal, start the frontend from the project root:

```bash
npm run dev
```

Open:

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:5000`
- API health/test route: `http://localhost:5000/`

## API Overview

The Express server exposes routes under the following prefixes:

- `/api/auth` - Registration, login, and authentication
- `/api/courses` - Course management
- `/api/enrollments` - Enrollment and lesson progress
- `/api/saved` - Saved courses
- `/api/certificates` - Certificates
- `/api/users` - User information and completions
- `/api/referrals` - Referrals
- `/api/payouts` - Payout management
- `/api/subscribe` - Newsletter subscriptions
- `/api/contact` - Contact form submissions

## Build for Production

Build the frontend:

```bash
npm run build
```

Preview the production frontend:

```bash
npm run preview
```

Start the backend:

```bash
cd backend
npm start
```

## Available Scripts

### Frontend

- `npm run dev` - Start the Vite development server
- `npm run build` - Create a production build
- `npm run preview` - Preview the production build
- `npm start` - Start Vite

### Backend

- `npm run dev` - Start the API with Nodemon
- `npm start` - Start the API with Node.js

## Notes

- Store secrets only in environment files and never commit them to source control.
- The frontend uses HashRouter, so routes work under static hosting with hash-based navigation.
- Restart the frontend and backend after changing environment variables.
