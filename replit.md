# Overview

EduConnect is a comprehensive educational platform that bridges the gap between students and colleges. The system features three distinct user roles (student, college, admin) with role-based dashboards, college search and application functionality, and a referral system. The platform enables students to discover and apply to colleges, colleges to manage their profiles and applications, and administrators to oversee the entire ecosystem.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Framework**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for client-side routing
- **Form Handling**: React Hook Form with Zod validation via Hookform resolvers

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ESM modules
- **Authentication**: Replit Auth with OpenID Connect integration using Passport.js
- **Session Management**: Express sessions with PostgreSQL storage using connect-pg-simple
- **API Design**: RESTful API with role-based access control

## Database Layer
- **Database**: PostgreSQL with Neon serverless connection
- **ORM**: Drizzle ORM with full TypeScript support
- **Schema Management**: Shared schema definitions between client and server
- **Migrations**: Drizzle Kit for database migrations

## Data Models
The system manages five core entities:
- **Users**: Authentication and role management (student/college/admin)
- **Colleges**: Institution profiles with approval workflow
- **Courses**: Educational programs offered by colleges
- **Applications**: Student applications to colleges with status tracking
- **Referrals**: User referral system with reward tracking
- **Course Materials**: Additional resources for courses

## Authentication & Authorization
- **Provider**: Replit Auth with OpenID Connect
- **Session Storage**: PostgreSQL-backed sessions with secure cookie configuration
- **Role-based Access**: Three distinct user roles with different permission levels
- **Security**: HTTP-only cookies, CSRF protection, and secure session management

## File Structure
- **Monorepo**: Single repository with client, server, and shared code
- **Client**: React frontend in `/client` directory with component-based architecture
- **Server**: Express backend in `/server` directory with modular route handling
- **Shared**: Common TypeScript definitions and schemas in `/shared` directory

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL database with connection pooling
- **Environment**: DATABASE_URL required for database connectivity

## Authentication Services
- **Replit Auth**: OpenID Connect authentication provider
- **Required Environment Variables**: REPL_ID, ISSUER_URL, SESSION_SECRET, REPLIT_DOMAINS

## UI Component Library
- **Radix UI**: Headless UI components for accessibility and functionality
- **Shadcn/ui**: Pre-styled component library built on Radix primitives
- **Tailwind CSS**: Utility-first CSS framework for styling

## Development Tools
- **Vite**: Frontend build tool and development server
- **TypeScript**: Type safety across the entire stack
- **Drizzle Kit**: Database migration and introspection tool
- **ESBuild**: Production bundling for the backend server

## Third-party Libraries
- **TanStack Query**: Server state management and caching
- **React Hook Form**: Form validation and submission
- **Zod**: Runtime type validation and schema definition
- **Date-fns**: Date manipulation and formatting utilities