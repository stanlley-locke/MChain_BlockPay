# Overview

BlockPay is a mobile payment application that simulates blockchain-based transactions for peer-to-peer money transfers. The application features a React frontend with TypeScript, an Express.js backend, PostgreSQL database with Drizzle ORM, and integrates Replit's authentication system. The platform includes both user and admin interfaces, supporting features like contact management, transaction processing, messaging, and administrative oversight of the payment network.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for development tooling
- **UI Framework**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form processing

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API endpoints with structured error handling and request logging
- **Authentication**: Replit's OpenID Connect (OIDC) authentication with Passport.js strategy
- **Session Management**: Express sessions with PostgreSQL session store using connect-pg-simple

## Database Layer
- **Database**: PostgreSQL with Neon serverless driver
- **ORM**: Drizzle ORM for type-safe database operations and schema management
- **Schema**: Relational design with tables for users, contacts, transactions, messages, blockchain blocks, and sessions
- **Migrations**: Drizzle Kit for database schema migrations and updates

## Authentication & Authorization
- **Provider**: Replit OIDC authentication system
- **Session Storage**: Server-side sessions stored in PostgreSQL with configurable TTL
- **Role-Based Access**: Admin and regular user roles with protected route middleware
- **Security**: HttpOnly cookies, CSRF protection, and secure session configuration

## Core Business Logic
- **Payment Processing**: Simulated blockchain transaction system with pending/confirmed states
- **Contact Management**: User contact lists with phone number validation and normalization
- **Messaging System**: Internal messaging between users with read/unread status tracking
- **BlockPay Numbers**: Auto-generated unique phone numbers for user identification

## File Organization
- **Monorepo Structure**: Shared schema between frontend and backend in `/shared` directory
- **Client Code**: React application in `/client` with organized components, pages, and utilities
- **Server Code**: Express backend in `/server` with services, routes, and database configuration
- **Configuration**: Centralized config files for TypeScript, Tailwind, Vite, and Drizzle

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Environment Variables**: `DATABASE_URL` for database connection string

## Authentication Services
- **Replit OIDC**: Authentication provider with configurable issuer URL
- **Session Security**: Requires `SESSION_SECRET` environment variable for session encryption

## Development Tools
- **Vite**: Frontend build tool with React plugin and development server
- **Replit Plugins**: Development banner, error overlay, and cartographer for Replit integration
- **PostCSS**: CSS processing with Tailwind CSS and Autoprefixer

## UI Component Libraries
- **Radix UI**: Comprehensive set of unstyled, accessible UI primitives
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **Lucide React**: Icon library for consistent iconography

## Utility Libraries
- **Date-fns**: Date manipulation and formatting utilities
- **Zod**: Runtime type validation for forms and API schemas
- **Clsx/TWMerge**: Conditional CSS class name utilities
- **Memoizee**: Function memoization for performance optimization