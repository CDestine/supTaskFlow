# SupTaskFlow

**Kanban Task Management Application**
Version 1.0 – 2025

## Description

SupTaskFlow is a Kanban-style task management web application developed as part of a school project. Its main goal is to provide an intuitive interface for organizing tasks across boards, lists, and cards — similar to tools like Trello.

The project is built with a **React** frontend (Vite) and a **Strapi** backend (Node.js), connected through a REST API. It includes user authentication, card management, labels, and a dark mode.

SupTaskFlow offers:

- a responsive web interface built with React;
- a REST API powered by Strapi CMS.

## Project Screenshots

![Page d'accueil](screenshots/home.png)
![Vue Board](screenshots/board.png)
![Modal Carte](screenshots/card_modal.png)

## Features

- User authentication (login / register)
- Kanban boards management
- Lists and cards organization
- Labels on cards
- Dark mode
- REST API with Strapi
- Modular React component architecture

## Educational Objectives

This project was designed to:

- build a full-stack web application from scratch;
- understand REST API design and consumption;
- work with a headless CMS (Strapi);
- manage application state in React;
- practice component-based UI development.

## Tech Stack

**Frontend**

- React 18 (Vite)
- JSX components
- Zustand (state management)

**Backend**

- Strapi (Node.js)
- SQLite (default) / MySQL / PostgreSQL

## Installation

### Requirements

- Node.js >= 18
- npm or yarn

### Clone the repository

```bash
git clone https://github.com/CDestine/supTaskFlow
cd supTaskFlow
```

### Backend (Strapi)

> You will need to create a `.env` file in the `backend/` folder based on the required Strapi environment variables (APP_KEYS, JWT_SECRET, DATABASE_CLIENT, etc.). Never commit this file to Git.

```bash
cd backend
npm install
npm run develop
```

### Frontend (React)

```bash
cd frontend
npm install
npm run dev
```

The app will be available at `http://localhost:5173` and the API at `http://localhost:1337`.

## Project Structure

```
supTaskFlow/
├── backend/                  # Strapi API
│   ├── src/
│   │   └── api/
│   │       ├── board/        # Board management
│   │       ├── list/         # List management
│   │       ├── card/         # Card management
│   │       └── label/        # Label management
│   └── config/
├── frontend/                 # React app
│   └── src/
│       ├── api/              # API calls
│       ├── components/       # UI components
│       │   ├── auth/         # Login / Register
│       │   ├── kanban/       # Board, Column, Card
│       │   └── ui/           # Modal, Spinner, Toast
│       ├── hooks/            # Custom hooks
│       ├── pages/            # App pages
│       └── store/            # State management
└── Readme.md
```
