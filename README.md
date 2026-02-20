# Book Hub

A full-stack book discovery web application built with React, TypeScript, and Node.js. Users can browse, search, and filter books by genre, author, rating, and more. Admins can manage the book catalogue and view read-count insights.

**Live demo:** https://bookhub-eta-eight.vercel.app
**API:** https://bookhub-d4ad.onrender.com/api

---

## Features

### Public
- Browse books with cover images, ratings, and genres
- Full-text search across title, author, and description
- Filter by genre (multi-select), rating range, and publication date
- Sort by newest, rating, most read, or title
- Paginated results (12 per page)
- Book detail page with all metadata

### Authenticated users
- Register and log in with JWT-based auth
- Session persists across page refreshes (token stored in localStorage)
- Auth state managed via React Context

### Admin
- Protected admin dashboard (`/admin`)
- Create, edit, and delete books via modal form
- Insights dashboard: total reads, top 5 / bottom 5 books, recently added

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite |
| UI | Material UI v7 |
| State | Redux Toolkit (filters), React Context (auth) |
| Routing | React Router DOM v7 |
| Backend | Node.js, Express 5 |
| Database | MongoDB (Mongoose) |
| Auth | JWT + bcrypt |

---

## Project Structure

```
/
├── frontend/          # React + TypeScript app
│   ├── src/
│   │   ├── api/       # Axios instance + API call functions
│   │   ├── components/# Reusable UI components
│   │   ├── context/   # Auth context + provider
│   │   ├── hooks/     # useAuth, useDebounce
│   │   ├── pages/     # Page-level components
│   │   ├── router/    # AppRouter, AdminRoute, ProtectedRoute
│   │   ├── store/     # Redux store + slices (books, filter, ui)
│   │   └── types/     # Shared TypeScript types
│   └── vercel.json    # Vercel SPA rewrite rule
│
└── backend/           # Node.js + Express API
    ├── src/
    │   ├── controllers/  # books, auth, insights
    │   ├── middleware/    # auth, admin, errorHandler
    │   ├── models/        # Book, User (Mongoose schemas)
    │   └── routes/        # auth.routes, books.routes
    ├── server.js
    └── seed.js            # Seeds 1 admin + 1 user + 40 books
```

---

## Local Setup

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)

### 1. Clone the repo

```bash
git clone https://github.com/josueahadi/bookhub.git
cd bookhub
```

### 2. Backend

```bash
cd backend
cp .env.example .env   # fill in your values (see below)
npm install
npm run seed           # optional: populate the database
npm run dev            # starts on http://localhost:8000
```

**Backend `.env`**

```
PORT=8000
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/bookhub
JWT_SECRET=your_secret_here
JWT_EXPIRES_IN=7d
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env   # fill in your values
npm install
npm run dev            # starts on http://localhost:5173
```

**Frontend `.env`**

```
VITE_API_BASE_URL=http://localhost:8000/api
```

### Seed credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@bookhub.com | admin123 |
| User | user@bookhub.com | user123 |

---

## API Reference

Base URL: `/api`

### Auth

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | None | Register a new user |
| POST | `/auth/login` | None | Login, returns JWT |
| GET | `/auth/me` | Bearer token | Get current user |

### Books

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/books` | None | List books (see filters below) |
| GET | `/books/:id` | None | Get book by ID (increments readCount) |
| POST | `/books` | Admin | Create a book |
| PUT | `/books/:id` | Admin | Update a book |
| DELETE | `/books/:id` | Admin | Delete a book |
| GET | `/books/insights` | Admin | Read count insights |

#### GET `/books` query parameters

| Param | Type | Example | Description |
|---|---|---|---|
| `search` | string | `harry` | Full-text search (title, author, description) |
| `genre` | string | `Fiction,Drama` | Comma-separated genres |
| `author` | string | `Orwell` | Partial, case-insensitive match |
| `sortBy` | string | `rating` | `publishedDate`, `rating`, `readCount`, `createdAt`, `title` |
| `sortOrder` | string | `asc` | `asc` or `desc` |
| `page` | number | `2` | Page number (default: 1) |
| `limit` | number | `12` | Results per page (max: 50, default: 12) |
| `minRating` | number | `3.5` | Minimum rating filter |
| `maxRating` | number | `5` | Maximum rating filter |
| `startDate` | string | `2000-01-01` | Published after date |
| `endDate` | string | `2023-12-31` | Published before date |

#### GET `/books/insights` response

```json
{
  "totalReads": 12430,
  "top5MostRead": [...],
  "bottom5LeastRead": [...],
  "recentlyAdded": [...],
  "readCountPerBook": [...]
}
```

---

## Deployment

| Service | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
