# Mongolian Inventory Management System

## Overview

This is a Mongolian-language inventory management system built as a full-stack web application. The system allows users to track product inventory, manage warehouse stock, and process sales transactions. The application features a clean, Material Design-inspired interface optimized for Mongolian text (Cyrillic script) with excellent typography support via the Inter font family.

The system provides two main views:
- **Main Sales Page**: Search products, enter price/quantity, and complete transactions that automatically deduct from inventory
- **Warehouse Page**: View and edit product details, including product names and initial inventory counts

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript, using Vite as the build tool and development server

**UI Component Library**: shadcn/ui (Radix UI primitives) with Tailwind CSS for styling
- Comprehensive set of pre-built accessible components (dialogs, forms, cards, buttons, etc.)
- Customized "new-york" style variant with neutral base color
- Design system uses CSS variables for theming with support for light/dark modes

**Routing**: Wouter for client-side routing
- Lightweight routing solution with two main routes: `/` (main page) and `/warehouse` (warehouse management)
- 404 not-found page for unmatched routes

**State Management**: 
- TanStack Query (React Query) for server state management and API data fetching
- React Hook Form with Zod validation for form state and validation
- Local component state via React hooks for UI interactions

**Design System**:
- Typography scale designed for Mongolian Cyrillic text
- Consistent spacing system using Tailwind utility classes
- Responsive grid layout (single column mobile, two-column desktop)
- Material Design principles adapted for data-heavy workflows

### Backend Architecture

**Framework**: Express.js with TypeScript running on Node.js

**API Design**: RESTful API with JSON responses
- `GET /api/products` - Retrieve all products
- `POST /api/products` - Create new product
- `PATCH /api/products/:id` - Update product details (name, initial inventory)
- `POST /api/products/:id/complete` - Complete sale transaction (subtract inventory)

**Data Validation**: Zod schemas for runtime type validation
- Shared schema definitions between frontend and backend
- Input validation with localized Mongolian error messages

**Error Handling**: Centralized error handling with appropriate HTTP status codes
- 400 for validation errors
- 404 for not found resources
- 500 for server errors

**Development Tooling**:
- Vite middleware integration for hot module replacement in development
- Custom logging middleware for API request tracking
- TypeScript strict mode enabled for type safety

### Data Storage

**Current Implementation**: In-memory storage via `MemStorage` class
- Products stored in a JavaScript Map
- UUID-based product IDs using Node's crypto module
- Full CRUD operations support
- Data does not persist between server restarts

**Schema Structure** (defined in Drizzle ORM):
```typescript
products {
  id: varchar (primary key, UUID)
  name: text (product name in Mongolian)
  initialInventory: integer (starting stock count)
  currentInventory: integer (current available stock)
}
```

**Database Configuration**: 
- Drizzle ORM configured for PostgreSQL dialect
- Migration files output to `./migrations` directory
- Schema located in `shared/schema.ts` for code sharing
- Database credentials expected via `DATABASE_URL` environment variable

**Note**: The application is architected to use PostgreSQL via Drizzle ORM but currently uses in-memory storage. The `IStorage` interface abstracts the storage layer, allowing easy migration to PostgreSQL by implementing a database-backed storage class.

### Code Organization

**Monorepo Structure**:
- `/client` - Frontend React application
  - `/src/components` - Reusable UI components
  - `/src/pages` - Page-level components
  - `/src/lib` - Utility functions and shared client logic
  - `/src/hooks` - Custom React hooks
- `/server` - Backend Express application
  - `routes.ts` - API route definitions
  - `storage.ts` - Data storage abstraction layer
  - `vite.ts` - Vite development server integration
- `/shared` - Code shared between client and server
  - `schema.ts` - Drizzle schema and Zod validation schemas

**Path Aliases**: TypeScript path mapping configured for clean imports
- `@/*` maps to `client/src/*`
- `@shared/*` maps to `shared/*`
- `@assets/*` maps to `attached_assets/*`

### Build and Deployment

**Development**: `npm run dev` - Runs TypeScript server with Vite HMR
**Production Build**: 
- Client: Vite builds optimized React bundle to `dist/public`
- Server: esbuild bundles server code to `dist/index.js` as ESM module
**Production Start**: `npm start` - Runs compiled Node.js application

**Environment Requirements**:
- Node.js with ESM support
- DATABASE_URL environment variable (for PostgreSQL when implemented)

## External Dependencies

### Core Framework Dependencies
- **React 18**: UI library with modern hooks and concurrent features
- **Express.js**: Web application framework for Node.js backend
- **TypeScript**: Static type checking across entire codebase
- **Vite**: Fast build tool and development server with HMR

### Database & ORM
- **Drizzle ORM**: TypeScript ORM with schema definitions and migrations
- **@neondatabase/serverless**: PostgreSQL client (serverless-compatible)
- **drizzle-zod**: Integration between Drizzle schemas and Zod validation

### UI Component Libraries
- **Radix UI**: Comprehensive collection of unstyled, accessible component primitives
  - Dialog, Dropdown, Select, Checkbox, Radio Group, Tabs, Toast, and 20+ other components
- **Tailwind CSS**: Utility-first CSS framework with custom configuration
- **class-variance-authority**: Type-safe variant API for component styling
- **lucide-react**: Icon library with consistent design

### Form Management & Validation
- **React Hook Form**: Performant form state management
- **Zod**: TypeScript-first schema validation
- **@hookform/resolvers**: Resolvers for validation library integration

### State Management & Data Fetching
- **TanStack Query**: Powerful async state management for React
  - Configured with infinite stale time and disabled auto-refetching
  - Custom query function for API requests with credentials

### Date & Time
- **date-fns**: Modern JavaScript date utility library

### Routing
- **wouter**: Minimalist routing library for React (< 2KB)

### Development Tools
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay
- **@replit/vite-plugin-cartographer**: Replit-specific development tooling
- **@replit/vite-plugin-dev-banner**: Development environment banner

### Session Management
- **connect-pg-simple**: PostgreSQL session store for Express (configured but not actively used)

### Build Tools
- **esbuild**: Fast JavaScript bundler for server code
- **tsx**: TypeScript execution for Node.js during development
- **PostCSS & Autoprefixer**: CSS processing pipeline

### Font Resources
- **Google Fonts**: Inter font family for excellent Cyrillic/Mongolian text support
- Additional font families referenced: Architects Daughter, DM Sans, Fira Code, Geist Mono