# ProxyBrowse - Web Proxy Application

## Overview

ProxyBrowse is a full-stack web proxy application that allows users to browse websites through a secure proxy server with built-in ad blocking capabilities. The application provides seamless navigation where all links on proxied websites are automatically routed through the proxy, ensuring complete ad-blocking and privacy protection across the entire browsing session. Users can enter URLs, configure proxy settings, and browse websites with all external links staying within the proxy environment.

## Recent Changes (August 12, 2025)

- **Enhanced URL Rewriting System**: Implemented comprehensive URL rewriting that routes all website links through the proxy
- **New Proxy Navigation Endpoints**: Added `/proxy-navigate`, `/proxy-resource`, and `/proxy-form` endpoints for seamless browsing
- **Complete Link Interception**: All links, images, CSS, JavaScript, and forms are automatically proxied
- **Navigation Indicator**: Added visual indicator showing proxy status and current website
- **Resource Caching**: Implemented caching for CSS, JavaScript, and image resources
- **Form Handling**: Full support for form submissions through the proxy
- **Vercel Deployment Configuration**: Created complete Vercel deployment setup with serverless functions
- **Serverless API Functions**: Converted proxy endpoints to Vercel serverless functions (`/api/proxy`, `/api/navigate`)
- **Production-Ready Build**: Configured proper build system for Vercel deployment with static file serving

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React Single Page Application**: Built with React 18 using TypeScript for type safety
- **UI Framework**: Implements shadcn/ui component library with Radix UI primitives for consistent, accessible components
- **Styling**: Uses Tailwind CSS with CSS variables for theming and responsive design
- **State Management**: Utilizes React Query (@tanstack/react-query) for server state management and caching
- **Routing**: Implements wouter for lightweight client-side routing
- **Form Handling**: Uses React Hook Form with Zod validation for type-safe form management

### Backend Architecture
- **Express.js Server**: RESTful API server handling proxy requests and application logic
- **Proxy Engine**: Custom proxy implementation that fetches and processes web content
- **Ad Blocking System**: Built-in content filtering that removes advertisements, tracking scripts, and unwanted elements using CSS selectors and pattern matching
- **Content Processing**: Uses Cheerio for server-side HTML parsing and manipulation
- **Session Management**: In-memory storage for user proxy settings and preferences

### Database Layer
- **Drizzle ORM**: Type-safe database operations with PostgreSQL support
- **Neon Database**: Serverless PostgreSQL database for scalable data storage
- **Schema Management**: Centralized database schema definitions in TypeScript

### Build and Development
- **Vite**: Modern build tool for fast development and optimized production builds
- **TypeScript**: End-to-end type safety across client, server, and shared code
- **ESBuild**: Fast JavaScript bundling for server-side code
- **Development Tools**: Hot module replacement, error overlays, and development banners for Replit environment

### Security Features
- **Content Sanitization**: Removes potentially harmful scripts and tracking elements
- **Proxy Isolation**: All external requests are proxied through the server to protect client privacy
- **Input Validation**: Comprehensive validation using Zod schemas for all user inputs
- **CORS Protection**: Proper handling of cross-origin requests

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL database connection
- **drizzle-orm**: Type-safe database operations and query building
- **cheerio**: Server-side HTML parsing and manipulation for content processing
- **express**: Web application framework for the backend API

### UI Dependencies
- **@radix-ui/***: Comprehensive set of accessible UI primitives
- **@tanstack/react-query**: Server state management and data fetching
- **react-hook-form**: Form handling with performance optimization
- **tailwindcss**: Utility-first CSS framework
- **lucide-react**: Icon library for consistent iconography

### Development Dependencies
- **vite**: Build tool and development server
- **typescript**: Static type checking
- **esbuild**: JavaScript bundler for production builds
- **tsx**: TypeScript execution for development

### Third-party Services
- **Replit Integration**: Development environment with live preview and error handling
- **Font Services**: Google Fonts for typography (DM Sans, Fira Code, Geist Mono)
- **External Website Fetching**: Proxy functionality requires making HTTP requests to arbitrary external websites