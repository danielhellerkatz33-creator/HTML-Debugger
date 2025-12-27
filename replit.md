# PDC Manager

## Overview

PDC Manager is a Professional Darts Corporation simulation game built as a full-stack TypeScript application. Users manage darts players, simulate tournament calendars, track player statistics across 20+ attributes, and progress through seasons starting from 2011. The application features a cyberpunk-styled UI with dark theme aesthetics and neon accents.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript, using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state caching and synchronization
- **Styling**: Tailwind CSS with custom cyberpunk color palette (cyber-black, cyber-cyan, cyber-teal)
- **UI Components**: shadcn/ui component library with Radix UI primitives
- **Animations**: Framer Motion for page transitions and micro-interactions
- **Forms**: React Hook Form with Zod validation
- **Typography**: Rajdhani (sans-serif) and Share Tech Mono (monospace) fonts

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ESM modules
- **API Design**: RESTful endpoints defined in `shared/routes.ts` with Zod schemas for validation
- **Build System**: Custom build script using esbuild for server and Vite for client

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` contains all table definitions
- **Migrations**: Drizzle Kit for database migrations stored in `/migrations`
- **Key Entities**:
  - `gameState`: Simulation clock (currentDate, weekNumber, season)
  - `players`: Full roster with 20+ skill attributes (scoring, finishing, mental, career)
  - `events`: Tournament calendar
  - `matches`: Match results
  - `logs`: Activity logging

### Shared Code Pattern
The `shared/` directory contains code used by both frontend and backend:
- `schema.ts`: Drizzle table definitions and Zod insert schemas
- `routes.ts`: API route definitions with request/response types

### Project Structure
```
client/          # React frontend
  src/
    components/  # UI components including shadcn/ui
    hooks/       # React Query hooks for API calls
    pages/       # Route pages (Dashboard, Roster, Calendar, etc.)
    lib/         # Utilities and query client
server/          # Express backend
  routes.ts      # API endpoint handlers
  storage.ts     # Database operations layer
  db.ts          # Database connection
shared/          # Shared types and schemas
script/          # Build and seed scripts
```

## External Dependencies

### Database
- **PostgreSQL**: Primary database accessed via `DATABASE_URL` environment variable
- **Drizzle ORM**: Type-safe database queries with PostgreSQL dialect

### UI Framework
- **Radix UI**: Headless component primitives for accessibility
- **shadcn/ui**: Pre-built component library configured via `components.json`
- **Embla Carousel**: Carousel functionality
- **Recharts**: Data visualization for player stats

### Development Tools
- **Vite**: Development server with HMR and production bundling
- **Replit Plugins**: Runtime error overlay, cartographer, and dev banner for Replit environment