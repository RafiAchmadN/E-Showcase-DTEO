# SIMPONI DTEO

University E-Showcase & PjBL Management Platform.

## Tech Stack

- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS
- **Backend**: NestJS, TypeORM, PostgreSQL (default) or MySQL (`DB_TYPE=mysql`, for hosts like cPanel that only offer MySQL)
- **Infrastructure**: Docker Compose (3 containers)

## Deployment

- **Netlify** (frontend only): see `netlify.toml`
- **Render** (full stack, free tier): see `render.yaml` — one-click Blueprint deploy
- **cPanel** (shared hosting w/ Node.js Selector): see [DEPLOY_CPANEL.md](DEPLOY_CPANEL.md)

## Quick Start

```bash
# Development with Docker
docker-compose up --build

# Frontend only
cd frontend && npm install && npm run dev

# Backend only
cd backend && npm install && npm run start:dev
```

## Structure

```
simponi-dteo/
├── frontend/          # Next.js 15 app
│   └── src/
│       ├── app/       # App Router pages
│       │   ├── (public)/    # Public pages (home, login, register, e-showcase, etc)
│       │   └── dashboard/   # Authenticated dashboard pages
│       │       ├── mahasiswa/  # Student pages
│       │       ├── dosen/      # Lecturer pages
│       │       └── admin/      # Admin pages
│       ├── components/  # Reusable UI components
│       ├── lib/         # Utilities, API client, auth helpers
│       └── types/       # TypeScript types
├── backend/           # NestJS API
│   └── src/
│       ├── auth/      # JWT authentication
│       ├── users/     # User management
│       ├── projects/  # Project/showcase CRUD
│       ├── groups/    # Student groups
│       ├── documents/ # PjBL documents
│       ├── logbook/   # Activity logbook
│       ├── assessments/ # Grading
│       └── announcements/ # Announcements
└── docker-compose.yml
```

## Ports

- Frontend: 3000
- Backend API: 3001
- PostgreSQL: 5432

## Design

- Figma: figma.com/design/KeyGfrDVtxHJpsz6OqCNqR
- Primary: #0D3B7A (navy blue)
- Accent: #C75B12 (orange)
- Font: Inter
