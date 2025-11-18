# Mongolian Inventory Management System

## Overview

This is a Mongolian-language inventory management system built as a full-stack web application with PostgreSQL database persistence. The system allows users to track product inventory, manage warehouse stock, process sales transactions, view transaction history, and export reports. The application features a clean, Material Design-inspired interface optimized for Mongolian text (Cyrillic script) with excellent typography support via the Inter font family.

The system provides four main views:
- **Main Sales Page**: Search products by name, filter by category, enter price/quantity, and complete transactions that automatically deduct from inventory with low-stock warnings
- **Warehouse Page**: View and edit product details including names, categories, and initial inventory; delete products with confirmation; export product list to CSV
- **Transaction History Page**: View all completed sales with timestamps, export to CSV, and undo recent transactions (within 5 minutes)
- **Product Categories**: Organize products into categories (Food, Beverages, Cleaning, Clothing, Other) with filtering capabilities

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
- `GET /api/products` - Retrieve all products (ordered by creation date)
- `POST /api/products` - Create new product (requires name, optional category, initialInventory >= 0)
- `PATCH /api/products/:id` - Update product details (name and/or initialInventory with sold quantity validation)
- `DELETE /api/products/:id` - Delete product permanently
- `POST /api/products/:id/complete` - Complete sale transaction (requires price and quantity, creates transaction record)
- `GET /api/transactions` - Retrieve all transactions (ordered by date descending)
- `DELETE /api/transactions/:id` - Undo transaction (only within 5 minutes, restores inventory)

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

**Current Implementation**: PostgreSQL database via Neon with Drizzle ORM
- Full database persistence with automatic data recovery
- UUID-based product IDs using PostgreSQL's `gen_random_uuid()`
- Complete CRUD operations with transactions
- Data persists across server restarts

**Schema Structure**:
```typescript
products {
  id: varchar (primary key, UUID, auto-generated)
  name: text (product name in Mongolian)
  category: text (optional product category)
  initialInventory: integer (starting stock count)
  currentInventory: integer (current available stock)
  createdAt: timestamp (creation date, auto-generated)
}

transactions {
  id: varchar (primary key, UUID, auto-generated)
  productId: varchar (foreign key to products)
  productName: text (snapshot of product name)
  quantity: integer (units sold)
  price: decimal(10,2) (unit price)
  total: decimal(10,2) (total transaction amount)
  createdAt: timestamp (transaction date, auto-generated)
}
```

**Database Configuration**: 
- Drizzle ORM with Neon HTTP driver for PostgreSQL
- Database connection via `DATABASE_URL` environment variable
- Schema changes pushed using `npm run db:push`
- Schema located in `shared/schema.ts` for code sharing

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