# Imagify — AI Text-to-Image Generator SaaS

Full-stack academic project developed by **Hashim Khan** (`BSE231031`).

## Overview

Imagify is a SaaS web application that enables users to create accounts, receive free image-generation credits, generate AI images from text prompts, preview and download generated images, and purchase additional credits through payment packages.

This repository is being built progressively in phases. Phase 1 establishes the project foundation, frontend and backend environments, health-check endpoint, environment templates, and Git setup.

## Technology Stack

### Frontend
- React (JSX)
- Vite
- Tailwind CSS (`@tailwindcss/vite`)
- React Router DOM
- Axios
- React Toastify

### Backend
- Node.js
- Express.js (ES Modules)
- CORS
- dotenv
- Nodemon (development)

### Planned Integrations (Later Phases)
- MongoDB Atlas & Mongoose
- bcrypt & JWT Authentication
- Clipdrop API (AI image generation)
- Payment Gateway integration

## Project Folder Structure

```text
Imagify/
├── client/                 # React + Vite frontend
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/                 # Node.js + Express backend
│   ├── package.json
│   ├── server.js
│   └── .env.example
├── .gitignore
└── README.md
```

## Prerequisites

- **Node.js** (v18+ recommended)
- **npm** (comes with Node.js)
- **Git**

## Environment Configuration

Real `.env` files are excluded from Git via `.gitignore`. Before running the project with environment-specific settings, copy the example files and fill in your values:

### Frontend (`client/.env`)
```bash
cd client
cp .env.example .env
```

### Backend (`server/.env`)
```bash
cd server
cp .env.example .env
```

> **Note:** Never commit `.env` files or expose real API keys, database credentials, or JWT secrets.

## Installation & Startup

### 1. Frontend (`client/`)

```bash
cd client
npm install
npm run dev
```

### 2. Backend (`server/`)

```bash
cd server
npm install
npm run dev
```

For production mode without Nodemon:
```bash
cd server
npm start
```

## Local Development URLs

- **Frontend (Vite):** `http://localhost:5173`
- **Backend API:** `http://localhost:4000`
- **Backend Health Check:** `http://localhost:4000/api/health`
