# MatchU – Campus Buddy Finder
> IT3040 ITPM Project | BSc (Hons) in IT Year 3

## Project Structure
```
matchu/
├── backend/        ← Node.js + Express + MongoDB API
└── frontend/       ← React + Vite
```

---

## ⚡ Quick Setup

### 1. Set up MongoDB Atlas
1. Go to https://cloud.mongodb.com and log in
2. Create a new **free cluster**
3. Under "Database Access" → Add a new user (save the username & password)
4. Under "Network Access" → Add IP `0.0.0.0/0` (allow all, for development)
5. Click "Connect" → "Connect your application" → copy the connection string

### 2. Configure Backend
```bash
cd backend

# Open .env and replace the MONGO_URI with your Atlas connection string:
# MONGO_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/matchu?retryWrites=true&w=majority

npm install
npm run dev
```
Backend will run on http://localhost:5000

### 3. Start Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend will run on http://localhost:5173

---

## 🗂️ My Module: Buddy Matching & Participation

| Feature | Route | File |
|---------|-------|------|
| Join / Leave Events | POST /api/events/:id/join | routes/events.js |
| View Participants | GET /api/events/:id | routes/events.js |
| Send Buddy Request | POST /api/buddy/request | routes/buddy.js |
| Accept/Reject Request | PATCH /api/buddy/request/:id/respond | routes/buddy.js |
| Interest-Based Suggestions | GET /api/buddy/suggestions/:eventId | routes/buddy.js |
| Notifications | GET /api/notifications | routes/notifications.js |

## 📡 API Endpoints Summary

### Auth
- `POST /api/auth/register` – Register
- `POST /api/auth/login` – Login

### Events
- `GET /api/events` – List all events
- `GET /api/events/:id` – Event details + participants
- `POST /api/events` – Create event
- `POST /api/events/:id/join` – Join event
- `POST /api/events/:id/leave` – Leave event

### Buddy (Your Module)
- `GET /api/buddy/suggestions/:eventId` – Get interest-matched buddy suggestions
- `POST /api/buddy/request` – Send buddy request
- `GET /api/buddy/requests/received` – Incoming requests
- `GET /api/buddy/requests/sent` – Outgoing requests
- `PATCH /api/buddy/request/:id/respond` – Accept or reject
- `GET /api/buddy/buddies/:eventId` – Get accepted buddies for an event

### Users
- `GET /api/users/me` – Get own profile
- `PATCH /api/users/me` – Update profile
- `GET /api/users/me/events` – My joined events

### Notifications
- `GET /api/notifications` – All notifications
- `PATCH /api/notifications/:id/read` – Mark as read
- `PATCH /api/notifications/read-all` – Mark all read

---

## 🔮 Adding Real-Time Chat Later
Socket.io is already installed and configured in `server.js`.
When you're ready to add chat between accepted buddies:
1. Create a `Message` model in `models/Message.js`
2. Add a `chat` route in `routes/chat.js`
3. Add chat socket events in `server.js` under the existing connection handler
4. Build a `ChatPage.jsx` in the frontend

---

## 🛠 Tech Stack
- **Frontend:** React 18, Vite, React Router v6, Axios, Socket.io-client
- **Backend:** Node.js, Express, MongoDB, Mongoose, Socket.io
- **Auth:** JWT (JSON Web Tokens) + bcrypt
- **Fonts:** Syne + DM Sans
