# Ritualo - Gamified Habit Tracking Platform

A production-grade productivity and accountability platform with XP, levels, and social accountability. Track habits with photo proof, build streaks, and level up with friends.

## Features

- 📸 **Photo Proof Check-ins** - Upload proof of completed habits
- 🔥 **Streak Tracking** - Build momentum with daily streaks
- 👥 **Social Accountability** - Connect with friends for motivation
- 📊 **Dashboard Analytics** - Track your progress over time
- 🔔 **Smart Notifications** - Get reminded when streaks are at risk

## Tech Stack

**Frontend:**
- React 18 + Vite
- Tailwind CSS
- React Router
- Axios

**Backend:**
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- Multer for file uploads

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### Installation

1. **Clone and install dependencies:**
```bash
cd folksable

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

2. **Configure environment:**

Edit `server/.env`:
```env
MONGODB_URI=mongodb://localhost:27017/folksable
JWT_SECRET=your-secret-key
```

3. **Start the app:**

```bash
# Terminal 1 - Start MongoDB (if local)
mongod

# Terminal 2 - Start server
cd server
npm run dev

# Terminal 3 - Start client
cd client
npm run dev
```

4. **Open** http://localhost:5173

## Project Structure

```
folksable/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── context/        # React context
│   │   ├── services/       # API services
│   │   └── App.jsx
│   └── package.json
│
├── server/                 # Express backend
│   ├── models/             # Mongoose models
│   ├── routes/             # API routes
│   ├── middleware/         # Auth & upload middleware
│   ├── utils/              # Streak engine & scheduler
│   └── server.js
│
└── README.md
```

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/auth/signup | Register user |
| POST | /api/auth/login | Login user |
| GET | /api/rituals | Get user rituals |
| POST | /api/rituals | Create ritual |
| POST | /api/checkins | Upload check-in |
| GET | /api/feed | Get social feed |
| POST | /api/friends/request/:id | Send friend request |

## License

MIT
