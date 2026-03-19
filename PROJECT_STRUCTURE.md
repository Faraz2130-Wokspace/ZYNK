# PROJECT_STRUCTURE — ZYNK

This document explains what each folder/file does and how data flows through the app.

## Root (`ZYNK/`)

- **`client/`**: React (Vite) frontend.
- **`server/`**: Node/Express API + MongoDB integration.
- **`package.json`**: Root scripts (includes `dev:all` to run client + server).
- **`SETUP.md`**: Setup notes and prerequisites.

## Client (`client/src/`)

- **`assets/`**: Static assets (kept as-is).
- **`components/`**: Reusable UI components.
  - **`PostCard.jsx`**: Renders a single post card and its media.
  - **`Navbar.jsx` / `BottomNav.jsx`**: Navigation UI components.
- **`constants/`**: App-wide constants and static/mock datasets.
  - **`index.js`**: Shared constants such as API/image base URLs.
  - **`Database.js`**: Frontend-only mock/static datasets and hydration helpers (not used by live pages currently).
- **`context/`**: React Context providers.
  - **`AuthContext.jsx`**: Dev-mode auth context (hardcoded user/token and mock login/register).
- **`hooks/`**: Reserved for future custom hooks (`.gitkeep` placeholder).
- **`layouts/`**: Layout wrappers for routing.
  - **`MainLayout.jsx`**: Main app layout wrapper.
  - **`AuthLayout.jsx`**: Auth layout wrapper.
- **`pages/`**: Route-level pages/screens.
  - **`Home.jsx`**: Fetches and renders the posts feed using the backend.
  - **`Upload.jsx`**: Submits `FormData` to create a post (supports media).
  - **`Profile.jsx`**: Shows profile UI; fetches user/posts when `:id` is provided (with fallbacks).
  - **`Reels.jsx`**: “Minis” vertical feed (mock content).
  - **`Vlogs.jsx`**: Vlogs grid (mock content).
  - **`Music.jsx`**: Searches YouTube via `VITE_YOUTUBE_API_KEY` and plays tracks via embed.
  - **`Chat.jsx`**: Chat UI with local mock state.
  - **`Settings.jsx`**: Settings dashboard UI.
  - **`Landing.jsx` / `Login.jsx` / `Register.jsx`**: Entry/auth UI pages.
- **`routes/`**: Reserved for route configuration (`.gitkeep` placeholder).
- **`services/`**: Client-side API layer.
  - **`api.js`**: Axios instance configured with base URL and credentials.
  - **`auth.service.js`**: Auth API calls (`/auth/register`, `/auth/login`).
  - **`post.service.js`**: Post API calls (`/posts` create/list, etc.).
  - **`user.service.js`**: User API calls (declared, but corresponding server route is not present in current code).
- **`utils/`**: Reserved for future helpers (`.gitkeep` placeholder).
- **`App.jsx`**: Defines client routes.
- **`main.jsx`**: Client entry point (mounts the app + router).
- **`index.css`**: Tailwind directives + global styles.

## Server (`server/`)

- **`index.js`**: Express entry point (middleware, routes, static files, DB connect, listen).
- **`config/`**
  - **`db.js`**: MongoDB connection wiring (Mongoose `connect`).
- **`controllers/`**
  - **`auth.controller.js`**: Auth request handlers (currently register).
  - **`post.controller.js`**: Post request handlers (create/list).
- **`middleware/`**
  - **`auth.middleware.js`**: Placeholder for future JWT auth middleware.
  - **`error.middleware.js`**: Global error handler.
- **`models/`**: Mongoose schemas (kept as-is).
  - **`user.js`**: User schema/model.
  - **`post.js`**: Post schema/model.
- **`routes/`**: Thin Express routers (only wire endpoints → controllers).
  - **`auth.js`**: Auth routes (register).
  - **`posts.js`**: Post routes (create with Multer, list).
- **`public/images/`**: Uploaded media (served via `/images`).
- **`utils/`**: Reserved for future server helpers (`.gitkeep` placeholder).

## Data Flow (client → server → database → back)

### Fetching the home feed

1. **Client**: `Home.jsx` calls `getPostsRequest()` from `client/src/services/post.service.js`.
2. **Client API layer**: `post.service.js` uses the Axios instance from `services/api.js` (base URL `http://localhost:5001/api`).
3. **Server**: `server/index.js` routes `/api/posts` → `server/routes/posts.js`.
4. **Controller**: `post.controller.js` runs `Post.find().sort({ createdAt: -1 })`.
5. **Database**: MongoDB returns documents via Mongoose.
6. **Response**: Server responds with JSON array of posts; client renders them with `PostCard`.

### Uploading a post with media

1. **Client**: `Upload.jsx` builds a `FormData` payload and submits via `createPostRequest()`.
2. **Server**: `routes/posts.js` uses Multer `upload.single("media")` to save the file under `server/public/images`.
3. **Controller**: `createPost` stores `type`, `caption`, and (if present) `req.file.filename` in MongoDB.
4. **Client render**: `PostCard` builds the media URL as `http://localhost:5001/images/<filename>` so the browser can load the static file.

