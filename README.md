# ZYNK

ZYNK is a social-style web app with a feed, profiles, short-form “Minis” (reels), long-form vlogs, a music discovery/player page, and an upload flow backed by a Node/Express + MongoDB API.

## Tech Stack

- **Client**: React, Vite, React Router, Tailwind CSS, Axios
- **Server**: Node.js, Express, Mongoose, Multer, CORS, dotenv, bcryptjs
- **Database**: MongoDB

## Project Structure

```
ZYNK/
├── client/
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── constants/
│       ├── context/
│       ├── hooks/
│       ├── layouts/
│       ├── pages/
│       ├── routes/
│       ├── services/
│       ├── utils/
│       ├── App.jsx
│       ├── main.jsx
│       └── index.css
├── server/
│   ├── .env
│   ├── .env.example
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── public/
│   ├── routes/
│   ├── utils/
│   └── index.js
├── package.json
├── SETUP.md
└── PROJECT_STRUCTURE.md
```

## Getting Started

### Install

```bash
# from the project root
npm install

cd server && npm install
cd ../client && npm install
```

### Run (two terminals)

```bash
# Terminal 1
cd server
node index.js
```

```bash
# Terminal 2
cd client
npm run dev
```

### Run (single command)

From the project root:

```bash
npm run dev:all
```

## Environment Variables

### Client (`client/.env`)

- **VITE_YOUTUBE_API_KEY**

### Server (`server/.env`)

- **MONGO_URI**

## Features (from the current code)

- **Home feed**: fetches posts from the backend and renders them
- **Upload**: creates posts (and uploads media via multipart form data)
- **Profile**: profile view with a backend fetch when viewing a specific `:id` (with safe fallbacks)
- **Minis (Reels)**: short-form vertical video feed (mock content)
- **Vlogs**: long-form content grid (mock content)
- **Music**: YouTube-powered search/listen experience using `VITE_YOUTUBE_API_KEY`
- **Chat**: UI + backend messages + live updates
- **Settings**: settings dashboard UI

## Real-time Features

- **Chat**: powered by Socket.io
- **Online presence**: basic online user presence detection
Backup test
## Security

- **JWT authentication**
- **Rate limiting** on auth and upload routes (plus a global general limiter)
- **Input validation** on auth endpoints
- **Upload validation**: file type + 50MB size limit

