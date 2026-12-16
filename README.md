# SmartEyes Frontend

Web dashboard and real-time monitoring interface for the **SmartEyes** residential surveillance and anomaly detection system. Built with **Next.js 16**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and managed with **Bun**.

## Overview

SmartEyes Frontend enables building administrators, supervisors, and security guards to:

- Monitor live multi-camera feeds with real-time AI detection overlays over Socket.IO
- Track security and behavior violations (`lying`, `running`, `restricted_area`, etc.) with severity indicators and acknowledge/resolve workflows
- Visualize camera placements, FOV cones, and incident pins on interactive building floorplans
- Manage residents and enroll 512-dim ArcFace face embeddings
- View building-scoped dashboard KPIs and detection timelines

## Tech Stack

| Category | Technologies |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript 5 |
| Package Manager | Bun (`1.3+`) |
| Styling & UI | Tailwind CSS 4, Shadcn UI, Radix UI, Lucide React, `next-themes` |
| State & Data Fetching | TanStack Query v5, Zustand v5, Axios |
| Real-time | Socket.IO Client 4.8 |
| Forms & Validation | React Hook Form, Zod v4 |
| Tooling | ESLint, Prettier |

## Prerequisites

- **Bun 1.3+** (`curl -fsSL https://bun.sh/install | bash`)
- **Backend API** running on port `3001` (see [../backend/README.md](../backend/README.md))
- **AI Service** running on ports `8000` (HTTP) and `50051` (gRPC) (see [../ai-service/README.md](../ai-service/README.md))

## Quick Start

```bash
cd frontend

# 1. Install dependencies
bun install

# 2. Configure environment variables
cp .env.example .env.local

# 3. Start development server (http://localhost:3000)
bun run dev
```

## Configuration

Create `.env.local` in `frontend/`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
NEXT_PUBLIC_WS_URL=http://localhost:3001
```

| Variable | Description | Default |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Backend REST API base URL | `http://localhost:3001/api/v1` |
| `NEXT_PUBLIC_WS_URL` | Backend Socket.IO server URL | `http://localhost:3001` |

## Available Scripts

```bash
bun run dev          # Start Next.js dev server on http://localhost:3000
bun run build        # Build production bundle
bun run start        # Start production server
bun run lint         # Run ESLint
bunx tsc --noEmit    # Run TypeScript typecheck
```

## Project Structure (Feature-Based Architecture)

```text
frontend/
├── src/
│   ├── app/                          # Next.js App Router pages & layouts
│   │   ├── (auth)/login/             # Login page
│   │   ├── (main)/                   # Authenticated application shell
│   │   │   ├── dashboard/            # Overview KPIs & analytics
│   │   │   ├── live-monitoring/      # Live multi-camera grid & streaming
│   │   │   ├── monitoring-center/    # Interactive floorplan & live incidents
│   │   │   ├── notification/         # Violation alerts & review center
│   │   │   └── user-management/      # Resident & access management
│   │   ├── layout.tsx                # Root layout
│   │   ├── Providers.tsx             # React Query, Theme & Auth providers
│   │   └── globals.css               # Tailwind v4 global styles
│   │
│   ├── features/                     # Self-contained business domains
│   │   ├── auth/                     # api/, components/, hooks/, providers/, store/
│   │   ├── cameras/                  # api/, components/, hooks/, types/
│   │   ├── dashboard/                # components/
│   │   ├── floorplan/                # api/, components/, hooks/, types/
│   │   ├── residents/                # api/, components/, hooks/, types/
│   │   └── violations/               # api/, components/, hooks/, lib/, types/
│   │
│   ├── components/                   # Shared cross-feature UI
│   │   ├── layout/                   # Sidebar, navigation header, shell
│   │   ├── shared/                   # Reusable domain-agnostic widgets
│   │   └── ui/                       # Shadcn UI primitives
│   │
│   ├── hooks/                        # Shared utility hooks (e.g., use-mobile.ts)
│   ├── lib/                          # Core HTTP client, Socket.IO client, shared utils
│   │   └── api/                      # Axios instance with JWT interceptors & WS client
│   └── types/                        # Shared TypeScript interfaces
│
├── public/                           # Static assets
├── bun.lock                          # Bun lockfile
├── next.config.ts
├── tsconfig.json
└── package.json
```

## Service Ports

| Service | Port |
| --- | --- |
| Frontend (Next.js) | `3000` |
| Backend (NestJS REST + Socket.IO) | `3001` |
| AI Service (FastAPI HTTP + WS) | `8000` |
| AI Service (gRPC) | `50051` |
| Fake RTSP (MediaMTX) | `8554` |
