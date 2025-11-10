# Smart Study Planner - Development TODO

## Project Overview
Build a complete MERN application with backend (Node.js/Express/MongoDB) and frontend (React/Vite/TypeScript) including all specified features: auth, scheduling, tasks, Pomodoro, analytics, notes, etc.

## Steps to Complete

### 1. Project Structure Setup
- [x] Create /server and /client directories with subfolders as per architecture
- [x] Initialize git repo and add .gitignore

### 2. Backend Setup (/server)
- [x] Create package.json with all dependencies (Express, Mongoose, JWT, etc.)
- [x] Set up tsconfig.json, nodemon.json
- [x] Create .env.example with required variables
- [x] Basic Express app setup with TypeScript

### 3. Backend Models (Mongoose)
- [ ] User model
- [ ] Subject model
- [ ] Task model
- [ ] Session model
- [ ] PomodoroLog model
- [ ] Note model
- [ ] AnalyticsSnapshot model
- [ ] RefreshToken model

### 4. Backend Middleware
- [ ] Auth middleware (JWT verification)
- [ ] Error handler middleware
- [ ] Rate limiting middleware
- [ ] CORS, Helmet setup
- [ ] Validation middleware (zod)
- [ ] Logging middleware (Winston)

### 5. Backend Controllers & Routes
- [ ] Auth routes (register, login, logout, refresh, etc.)
- [ ] Subjects CRUD routes
- [ ] Tasks CRUD routes with bulk operations
- [ ] Sessions CRUD routes with recurrence
- [ ] Pomodoro log routes
- [ ] Notes CRUD routes
- [ ] Analytics routes
- [ ] Streak routes
- [ ] Upload routes (Multer)

### 6. Backend Services & Utils
- [ ] Auth service (JWT, bcrypt)
- [ ] Email service stub
- [ ] Cron jobs for streaks/analytics
- [ ] Helper utilities (dayjs, etc.)
- [ ] Seed script for demo data

### 7. Backend Tests
- [ ] Auth flow tests
- [ ] Tasks CRUD tests
- [ ] Sessions range tests
- [ ] Jest + Supertest setup

### 8. Frontend Setup (/client)
- [ ] Create package.json with React, Vite, TypeScript, Tailwind, etc.
- [ ] Set up Vite config, tsconfig.json
- [ ] Create .env.example
- [ ] Install and configure shadcn/ui
- [ ] Set up Tailwind CSS

### 9. Frontend Core Structure
- [ ] Create types/interfaces
- [ ] Set up API client (TanStack Query)
- [ ] Set up Zustand store
- [ ] Create lib utilities (forms, helpers)
- [ ] Set up routing (React Router)

### 10. Frontend Components
- [ ] Layout components (sidebar, nav, header)
- [ ] Form components (inputs, selects with shadcn)
- [ ] UI components (cards, modals, buttons)
- [ ] Theme provider (dark/light)

### 11. Frontend Pages
- [ ] Auth pages (login, register)
- [ ] Dashboard page
- [ ] Calendar page (FullCalendar integration)
- [ ] Tasks page (Kanban with DnD)
- [ ] Pomodoro page (timer)
- [ ] Subjects page
- [ ] Notes page (rich editor)
- [ ] Analytics page (Recharts)
- [ ] Settings page

### 12. Frontend Features Implementation
- [ ] Auth flow (login/register/logout)
- [ ] Task management (CRUD, filters, search)
- [ ] Session scheduling (CRUD, recurrence, calendar)
- [ ] Pomodoro timer logic
- [ ] Notes with rich text
- [ ] Analytics charts
- [ ] Search and filters
- [ ] Notifications (browser)
- [ ] Onboarding/demo data load

### 13. Frontend Tests
- [ ] Page render tests
- [ ] Form validation tests
- [ ] Timer logic tests
- [ ] Vitest + Testing Library setup

### 14. Configuration & Tooling
- [ ] ESLint + Prettier config
- [ ] Husky + lint-staged
- [ ] Docker files (optional)
- [ ] Scripts (dev, build, test, seed, format)

### 15. Documentation & Finalization
- [ ] Top-level README with setup instructions
- [ ] Server README
- [ ] Client README
- [ ] Screenshots placeholders
- [ ] Final console summary

### 16. Testing & Deployment
- [ ] Run full local deployment test
- [ ] Verify all features work
- [ ] Ensure mobile responsiveness
- [ ] Check TypeScript errors, linting

## Current Progress
- [x] Plan approved by user
- [x] Step 1: Project Structure Setup completed
- [x] Step 2: Backend Setup (/server) completed
- [x] Step 3: Backend Models (Mongoose) completed
- [x] Step 4: Backend Middleware completed
- [x] Step 5: Backend Controllers & Routes completed
- [x] Step 6: Backend Services & Utils completed
- [x] Step 7: Backend Tests - basic setup done
- [x] Step 8: Frontend Setup (/client) - package.json, basic structure, core components created
- [x] Step 9: Frontend Core Structure - types, api, utils, stores created
- [x] Step 10: Frontend Components - basic UI components created
- [x] Step 11: Frontend Pages - dashboard created, need auth and other pages
- [ ] Step 12: Frontend Features Implementation - partial
- [ ] Step 13: Frontend Tests - setup done
- [x] Step 14: Configuration & Tooling - Docker, ESLint, Prettier, Vite config, Tailwind config added
- [x] Step 15: Documentation & Finalization - comprehensive README with setup instructions
- [ ] Step 16: Testing & Deployment - need to test locally
