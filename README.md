# Imagify — AI Text-to-Image Generator SaaS

Full-stack MERN academic project developed by **Hashim Khan** (`BSE231031`).

- **Live Frontend:** https://imagify-steel-pi.vercel.app
- **GitHub Repository:** https://github.com/StdHashimKhan/Imagify

## Overview

Imagify is a full-stack AI text-to-image generator SaaS web application. Users can register and log in using HTTP-only JWT cookie sessions, receive 5 free starter credits, generate AI images from text prompts using Cloudflare Workers AI (`@cf/black-forest-labs/flux-1-schnell`), preview and download generated images, and purchase additional credit packages through **Safepay Sandbox** (configured for sandbox testing only, not live payments).

## Key Features

- **Landing & Pricing Pages:** Responsive SaaS landing page, sample image showcase, workflow overview, and credit package pricing (`Basic`, `Advanced`, `Business`).
- **Authentication & Session Management:** User registration and login with `bcryptjs` password hashing, JWT tokens stored in HTTP-only cookies, rate limiting, and session restoration via `/api/user/me`.
- **AI Image Generation:** Backend-proxied text-to-image generation via Cloudflare Workers AI (`@cf/black-forest-labs/flux-1-schnell`), atomic credit reservation, automatic credit refund on provider failure, live preview, and file download.
- **Safepay Sandbox Payments:** Server-authoritative credit package checkout (`Basic`: 100 credits / `$10`, `Advanced`: 500 credits / `$50`, `Business`: 5,000 credits / `$250`), Safepay Reporter API verification, Express Checkout HMAC-SHA512 webhook verification, and atomic MongoDB transactions. *(Sandbox mode only — no live payments are processed.)*

## Technology Stack

### Frontend (`client/`)
- React 19 (JSX) & Vite
- Tailwind CSS (`@tailwindcss/vite`)
- React Router DOM
- Axios (`withCredentials: true`)
- React Toastify
- Deployed on **Vercel** (with `/api/*` same-origin proxy rewrites)

### Backend (`server/`)
- Node.js & Express.js (ES Modules)
- MongoDB Atlas & Mongoose
- `bcryptjs`, `jsonwebtoken`, `cookie-parser`, `express-rate-limit`, `cors`, `dotenv`
- Cloudflare Workers AI (`@cf/black-forest-labs/flux-1-schnell`)
- Safepay Node SDK (`@sfpy/node-core`, Sandbox mode)
- Deployed on **Render**

## Project Folder Structure

```text
Imagify/
├── client/                     # React + Vite frontend
│   ├── public/
│   ├── src/
│   │   ├── assets/             # Sample images, showcase & plan data
│   │   ├── components/         # Navbar, Hero, Showcase, HowItWorks, About, Testimonials, FinalCTA, Footer, LoginModal
│   │   ├── config/             # Axios API client (api.js)
│   │   ├── context/            # AppContext auth & credit state
│   │   ├── pages/              # Home, BuyCredit, Result, NotFound
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vercel.json             # Vercel /api proxy & SPA rewrites
│   └── vite.config.js
├── server/                     # Node.js + Express backend
│   ├── config/                 # MongoDB Atlas connection (mongodb.js)
│   ├── controllers/            # userController, imageController, paymentController
│   ├── middleware/             # JWT protect middleware (authMiddleware.js)
│   ├── models/                 # User & Transaction Mongoose models
│   ├── routes/                 # userRoutes, imageRoutes, paymentRoutes
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

## Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- **Git**
- **MongoDB Atlas** database cluster
- **Cloudflare** account ID and Workers AI API token
- **Safepay Sandbox** merchant API key, secret key, and webhook secret

## Environment Variables

Real `.env` files are excluded from Git via `.gitignore`. Copy `.env.example` to `.env` in `client/` and `server/` and provide your own values locally.

### Frontend (`client/.env`)
- `VITE_BACKEND_URL` — Local backend URL (e.g., `http://localhost:4000`; production uses Vercel's same-origin `/api/*` proxy)

### Backend (`server/.env`)
- `PORT` — Server port (default: `4000`)
- `NODE_ENV` — `development` or `production`
- `CLIENT_URL` — Allowed frontend origin (e.g., `http://localhost:5173` locally)
- `MONGODB_URI` — MongoDB Atlas connection string
- `JWT_SECRET` — Secret key for signing JWT session cookies
- `JWT_EXPIRES_IN` — JWT expiration duration (e.g., `7d`)
- `CLOUDFLARE_ACCOUNT_ID` — Cloudflare account ID for Workers AI
- `CLOUDFLARE_API_TOKEN` — Cloudflare Workers AI Bearer API token
- `SAFEPAY_ENV` — Must be `sandbox`
- `SAFEPAY_API_KEY` — Safepay Sandbox public API key
- `SAFEPAY_SECRET_KEY` — Safepay Sandbox secret key
- `SAFEPAY_WEBHOOK_SECRET` — Safepay Express Checkout Sandbox webhook secret

## Local Setup & Startup

### 1. Backend (`server/`)
```bash
cd server
cp .env.example .env
npm install
npm run dev
```

### 2. Frontend (`client/`)
```bash
cd client
cp .env.example .env
npm install
npm run dev
```

## Local Development URLs

- **Frontend (Vite):** `http://localhost:5173`
- **Backend API:** `http://localhost:4000`
- **Health Check:** `http://localhost:4000/api/health`
- **Database Status:** `http://localhost:4000/api/db-status`
