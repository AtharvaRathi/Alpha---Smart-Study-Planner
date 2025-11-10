# Smart Study Planner

A comprehensive, production-ready MERN stack application for managing study sessions, tasks, and productivity. Features include authentication, scheduling, Pomodoro timer, analytics, notes, and more.

## 🚀 Features

- **Authentication**: Secure JWT-based auth with email verification
- **Task Management**: CRUD operations with priority levels, subtasks, and tags
- **Study Sessions**: Schedule sessions with recurrence and calendar integration
- **Pomodoro Timer**: Configurable focus/break intervals with session tracking
- **Analytics Dashboard**: Charts for productivity metrics and streaks
- **Notes & Resources**: Rich text notes with file attachments
- **Calendar View**: FullCalendar integration with drag-and-drop
- **Mobile Responsive**: Adaptive design for all devices
- **Dark/Light Theme**: System preference detection
- **Real-time Notifications**: Browser notifications for reminders

## 🛠 Tech Stack

### Backend
- **Node.js** with **Express** and **TypeScript**
- **MongoDB** with **Mongoose** ODM
- **JWT** authentication with refresh tokens
- **Zod** for validation
- **Winston** for logging
- **Multer** for file uploads

### Frontend
- **React** with **Vite** and **TypeScript**
- **Tailwind CSS** with **shadcn/ui** components
- **React Router** for navigation
- **TanStack Query** for server state
- **Zustand** for client state
- **FullCalendar** for scheduling
- **Recharts** for analytics
- **Framer Motion** for animations

## 📋 Prerequisites

- Node.js 18+
- MongoDB (local or cloud)
- npm or yarn

## 🚀 Local Deployment

### 1. Clone and Setup

```bash
# Clone the repository
git clone <repository-url>
cd smart-study-planner

# Setup backend
cd server
cp .env.example .env
npm install
npm run seed  # Creates demo user and data

# Setup frontend
cd ../client
cp .env.example .env
npm install
```

### 2. Environment Variables

#### Server (.env)
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/smart_study_planner
JWT_ACCESS_SECRET=your-access-secret-here
JWT_REFRESH_SECRET=your-refresh-secret-here
ACCESS_TOKEN_TTL=15m
REFRESH_TOKEN_TTL=7d
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
LOG_LEVEL=info
UPLOAD_DIR=uploads
```

#### Client (.env)
```env
VITE_API_URL=http://localhost:5000
```

### 3. Run the Application

```bash
# Terminal 1: Start backend
cd server
npm run dev

# Terminal 2: Start frontend
cd client
npm run dev
```

### 4. Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **Demo Account**: `demo@study.dev` / `Demo1234!`

## 📁 Project Structure

```
smart-study-planner/
├── server/                 # Backend API
│   ├── src/
│   │   ├── config/         # Database, logger config
│   │   ├── middleware/     # Auth, error handling, validation
│   │   ├── models/         # Mongoose schemas
│   │   ├── controllers/    # Route handlers
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── utils/          # Helper functions
│   │   ├── jobs/           # Cron jobs
│   │   └── tests/          # Unit tests
│   ├── uploads/            # File uploads
│   └── package.json
├── client/                 # Frontend React app
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── features/       # Feature-specific components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── lib/            # Utilities and API client
│   │   ├── pages/          # Page components
│   │   ├── store/          # Zustand stores
│   │   ├── types/          # TypeScript definitions
│   │   └── styles/         # Global styles
│   └── package.json
└── README.md
```

## 🧪 Testing

```bash
# Backend tests
cd server
npm test

# Frontend tests
cd client
npm test
```

## 🔧 Development Scripts

### Backend
```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run seed     # Seed demo data
npm run test     # Run tests
npm run lint     # Lint code
npm run format   # Format code
```

### Frontend
```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
npm run test     # Run tests
npm run lint     # Lint code
npm run format   # Format code
```

## 🐳 Docker (Optional)

```bash
# Build and run with Docker Compose
docker-compose up --build

# Or build individually
docker build -t smart-study-planner-server ./server
docker build -t smart-study-planner-client ./client
```

## 📊 API Documentation

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user

### Tasks
- `GET /api/tasks` - Get user's tasks
- `POST /api/tasks` - Create task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task
- `PATCH /api/tasks/:id/status` - Update task status

### Sessions
- `GET /api/sessions` - Get user's sessions
- `POST /api/sessions` - Create session
- `PUT /api/sessions/:id` - Update session
- `DELETE /api/sessions/:id` - Delete session

### Analytics
- `GET /api/analytics/overview` - Get analytics overview
- `GET /api/analytics/export` - Export data as CSV

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 📞 Support

For questions or issues, please open an issue on GitHub.

---

**Demo Credentials:**
- Email: `demo@study.dev`
- Password: `Demo1234!`

Happy studying! 📚✨
