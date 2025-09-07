# Overview

This is a full-stack audiobook catalog application built with React, Express, and PostgreSQL. The app provides a mobile-first interface for browsing audiobooks with features like search, filtering by genre, and administrative capabilities for managing the book collection. Users can view detailed information about books including cover images, descriptions, ratings, and durations.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **Routing**: Wouter for client-side routing with pages for catalog, admin, and book details
- **State Management**: TanStack Query for server state management and caching
- **Form Handling**: React Hook Form with Zod validation for type-safe form schemas
- **Mobile-First Design**: Responsive design optimized for mobile devices with bottom navigation

## Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM for type-safe database operations
- **File Uploads**: Multer middleware for handling book cover image uploads
- **API Design**: RESTful API with endpoints for books, genres, and admin statistics
- **Error Handling**: Centralized error handling middleware with structured error responses
- **Development Tools**: Vite integration for hot module replacement in development

## Data Storage
- **Primary Database**: PostgreSQL with connection pooling via Neon serverless
- **Schema Design**: Books table with fields for title, author, genre, series, description, cover URL, duration, and rating
- **File Storage**: Local filesystem storage for uploaded cover images served as static files
- **Database Migrations**: Drizzle Kit for schema migrations and database management

## Authentication and Authorization
- **Current State**: Basic user schema defined but authentication not yet implemented
- **Future Capability**: User table prepared with username/password fields for potential authentication system
- **Admin Access**: Currently open admin interface without authentication guards

# External Dependencies

## Core Runtime Dependencies
- **@neondatabase/serverless**: PostgreSQL database connection with WebSocket support
- **drizzle-orm**: Type-safe ORM for database operations
- **express**: Web framework for the backend API
- **multer**: File upload middleware for cover images
- **@tanstack/react-query**: Server state management and caching

## UI and Styling
- **@radix-ui/***: Comprehensive set of accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Component variant management
- **lucide-react**: Icon library for consistent iconography

## Development and Build Tools
- **vite**: Frontend build tool and development server
- **tsx**: TypeScript execution for the development server
- **esbuild**: Production bundling for the backend
- **@replit/vite-plugin-***: Replit-specific development enhancements

## Form and Validation
- **react-hook-form**: Form state management
- **@hookform/resolvers**: Integration with validation libraries
- **zod**: Runtime type validation and schema definition
- **date-fns**: Date manipulation utilities

## Database and Migration Tools
- **drizzle-kit**: Database migration and schema management
- **connect-pg-simple**: PostgreSQL session store (prepared for future use)