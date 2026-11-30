# PostYou

A full-stack social media platform that combines an Instagram-style public feed, YouTube-style video sharing, and a private personal vault — built end-to-end with the MERN stack, real-time notifications, and JWT authentication.

Users can create an account, share posts and videos, follow other creators, like/comment/save content, and get instant real-time notifications. The standout feature is the **Private Room** — a personal space where content stays visible only to its owner, completely separate from the public feed.

---

## Features

### Authentication & Security
- Register / login with JWT access + refresh tokens (stored as httpOnly cookies)
- Google OAuth login
- Forgot password / reset password via email (crypto-hashed reset tokens, 15-min expiry)
- Rate limiting on login, registration, and uploads
- Ownership checks on edit/delete actions
- Auto-login persistence across browser sessions

### Content
- Create text, image, and video posts with a rich text editor (TinyMCE)
- Upload videos with thumbnails, duration, and view counts (Cloudinary storage)
- Tag-based categorization
- Edit and delete your own content

### Social
- Follow / unfollow system
- "People to follow" suggestions
- Three feed types: **Global feed** (everyone), **Following feed** (people you follow), **Private room** (only you)
- Like, comment, and save (bookmark) on both posts and videos — powered by a single polymorphic schema shared across content types
- Real-time notifications via Socket.io (instant like/comment/follow alerts, delivered to the specific user's socket room)

### Search & Discovery
- Global search across posts, videos, and users
- Debounced live search

### UI / UX
- Light and dark theme toggle
- Fully responsive design with Tailwind CSS
- Skeleton loaders, empty states, and error boundaries
- Toast notifications and custom confirmation modals
- Sticky sidebar, infinite scroll, and optimistic UI updates

---

## Tech Stack

**Frontend:** React (Vite), Tailwind CSS, React Router, React Hook Form, TinyMCE, Axios, Socket.io-client, react-hot-toast

**Backend:** Node.js, Express.js, MongoDB with Mongoose, Socket.io, JWT, Multer, Cloudinary, Nodemailer

**Auth:** JWT (access + refresh token rotation), Google OAuth 2.0

---

## Architecture

```
Frontend (React)                    Backend (Node + Express)
├── Pages                           ├── Routes (10 route files)
├── Components + UI kit             ├── Middleware (auth, upload, rate limit)
└── API layer (axios + interceptors)├── Controllers (10 controllers)
        │                           └── Models (8 MongoDB schemas)
        │  REST API (cookies) + Socket.io (real-time)
        └───────────────────────────────┘
```

Requests flow through: `routes → middleware → controllers → models → MongoDB`, with reusable utilities for error handling, file uploads, and email. Comments, likes, and saves use a **polymorphic schema** (a single model with a dynamic reference) so the same logic works across both posts and videos without duplication.

---

## Project Structure

```
postyou/
├── backend/
│   ├── index.js                 # entry point, starts server + Socket.io
│   ├── src/
│   │   ├── app.js               # Express app, CORS, routes mounted
│   │   ├── db/                  # MongoDB connection
│   │   ├── models/               # 8 schemas: user, post, video, like,
│   │   │                         #   comment, follow, save, notification
│   │   ├── controllers/          # business logic (10 files)
│   │   ├── routes/               # API endpoint definitions (10 files)
│   │   ├── middleware/           # auth, optionalAuth, multer, error,
│   │   │                         #   ownership check, rate limiting
│   │   └── utils/                # ApiError, ApiResponse, asyncHandler,
│   │                             #   cloudinary, sendEmail, notification helper
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── api/                  # one file per resource (axios wrappers)
    │   ├── pages/                 # 14+ routed pages
    │   ├── components/            # Navbar, cards, comment section, UI kit
    │   ├── context/                # Auth + Theme providers
    │   ├── hooks/                  # useAuth, useSocket, useTheme, useConfirm
    │   └── socket/                 # Socket.io client setup
    └── .env.example
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- Cloudinary account (free tier)
- Gmail account with an App Password (for email features)
- Google Cloud OAuth credentials (optional, for Google login)

### 1. Clone the repository
```bash
git clone https://github.com/your-username/postyou.git
cd postyou
```

### 2. Backend setup
```bash
cd backend
npm install
cp .env.example .env
# fill in your MongoDB URI, JWT secrets, Cloudinary keys, email credentials
npm run dev
```

### 3. Frontend setup
```bash
cd frontend
npm install
cp .env.example .env
# set VITE_API_URL to your backend URL
npm run dev
```

The backend runs on `http://localhost:8000` and the frontend on `http://localhost:5173` by default.

---

## Environment Variables

**Backend (`backend/.env`)**
```
PORT=8000
MONGODB_URI=
ACCESS_TOKEN_SECRET=
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_SECRET=
REFRESH_TOKEN_EXPIRY=30d
CORS_ORIGIN=http://localhost:5173
FRONTEND_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
EMAIL_USER=
EMAIL_PASS=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=
```

**Frontend (`frontend/.env`)**
```
VITE_API_URL=http://localhost:8000/api/v1
VITE_SOCKET_URL=http://localhost:8000
VITE_TINYMCE_API_KEY=
```

---

## API Overview

All endpoints are prefixed with `/api/v1`.

| Resource | Base Path | Key Endpoints |
|---|---|---|
| Auth | `/auth` | register, login, logout, refresh-token, google, forgot/reset password |
| Users | `/users` | profile/:username, update-account, avatar, suggested, search |
| Posts | `/posts` | global, feed, private/all, create, update, delete |
| Videos | `/videos` | global, feed, upload, view increment |
| Follows | `/follows` | toggle, followers, following, status |
| Likes | `/likes` | toggle, list, status (polymorphic — Post/Video) |
| Comments | `/comments` | add, list, delete |
| Saves | `/saves` | toggle, list (polymorphic) |
| Notifications | `/notifications` | list, mark-read, mark-all-read |
| Search | `/search` | global, posts, videos |

---

## Known Limitations / Roadmap

- Global feed pagination is per-content-type (posts and videos paginate independently), which can occasionally affect strict chronological ordering across pages
- Theme preference is stored per browser tab (not synced across devices/accounts)
- No dedicated followers/following list page yet (counts are shown on profile)

---

## Author

Built by Harsh Tiwari as a full-stack portfolio project.
