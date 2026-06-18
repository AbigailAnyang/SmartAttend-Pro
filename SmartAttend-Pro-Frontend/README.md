# SmartAttend Pro — Frontend

Modern React frontend for the SmartAttend Pro attendance management system, connected to the [Laravel API backend](https://github.com/AbigailAnyang/SmartAttend-Pro-Backend).

## Tech Stack

- React 19 + Vite
- React Router DOM
- Axios (with Sanctum Bearer token auth)
- Tailwind CSS v4
- html5-qrcode (student QR scanning)
- Lucide React (icons)

## Features

### Authentication
- Login & Register pages
- Role-based routing (lecturer / student / admin)
- Token stored in localStorage
- Protected routes with auto-redirect

### Lecturer Dashboard
- Overview with live stats
- Course management & creation
- Start/end class sessions with geolocation
- QR code display for attendance
- Live attendance feed
- Session analytics
- Fraud detection logs

### Student Dashboard
- Personal attendance overview
- QR code scanner for check-in
- Attendance history
- Course enrollment

## Prerequisites

- Node.js 18+
- Laravel backend running at `http://localhost:8000`

## Installation

```bash
cd SmartAttend-Pro-Frontend
npm install
```

## Environment Setup

Copy the example env file and adjust if needed:

```bash
cp .env.example .env
```

Default API URL:
```
VITE_API_URL=http://localhost:8000/api
```

## Running Locally

**Terminal 1 — Backend:**
```bash
cd SmartAttend-Pro-Backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve
```

**Terminal 2 — Frontend:**
```bash
cd SmartAttend-Pro-Frontend
npm run dev
```

Open **http://localhost:5173** in your browser.

## Demo Flow

1. **Register** as a lecturer → create a course
2. **Register** as a student (different browser/incognito) → enroll in the course
3. **Lecturer**: Start a session (allow GPS) → display QR code
4. **Student**: Scan QR code (allow GPS + camera) → attendance marked
5. **Lecturer**: View analytics & fraud detection

## Project Structure

```
src/
├── components/
│   ├── layout/       # Sidebar, Header, DashboardLayout
│   └── ui/           # Button, Card, Table, Badge, etc.
├── context/          # AuthContext (token + user state)
├── pages/
│   ├── auth/         # Login, Register
│   ├── lecturer/     # Lecturer dashboard pages
│   └── student/      # Student dashboard pages
├── routes/           # AppRoutes, ProtectedRoute
└── services/api/     # Axios instance + API service modules
```

## API Endpoints Used

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/register` | User registration |
| POST | `/login` | User login |
| POST | `/logout` | User logout |
| GET | `/courses` | List courses |
| POST | `/courses` | Create course |
| POST | `/enroll` | Enroll student |
| GET | `/enrollments` | List enrollments |
| POST | `/sessions/start` | Start session |
| PUT | `/sessions/{id}/end` | End session |
| GET | `/sessions/active` | Active sessions |
| GET | `/sessions/{id}/qr` | QR code |
| POST | `/attendance/mark` | Mark attendance |
| GET | `/sessions/{id}/attendance` | Session attendance |
| GET | `/my-attendance` | Student history |
| GET | `/analytics/session/{id}` | Analytics |
| GET | `/fraud/session/{id}` | Fraud detection |
| GET | `/dashboard/stats` | Dashboard stats |

## Build for Production

```bash
npm run build
npm run preview
```
