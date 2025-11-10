export interface User {
  _id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  avatarUrl?: string;
  preferences: {
    theme: 'light' | 'dark' | 'system';
    pomodoro: {
      focusMins: number;
      shortBreakMins: number;
      longBreakMins: number;
      longBreakEvery: number;
    };
    timezone: string;
  };
  streak: {
    current: number;
    longest: number;
    lastActiveDate: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Subject {
  _id: string;
  userId: string;
  name: string;
  color: string;
  goalHours?: number;
  icon?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  _id: string;
  userId: string;
  subjectId?: string;
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'todo' | 'in_progress' | 'done';
  dueDate?: string;
  tags: string[];
  subtasks: { title: string; done: boolean }[];
  attachments: { name: string; url: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface Session {
  _id: string;
  userId: string;
  subjectId?: string;
  title: string;
  description?: string;
  start: string;
  end: string;
  location?: string;
  recurrence?: {
    freq: 'daily' | 'weekly';
    interval: number;
    byWeekday?: number[];
  };
  createdAt: string;
  updatedAt: string;
}

export interface PomodoroLog {
  _id: string;
  userId: string;
  subjectId?: string;
  startedAt: string;
  endedAt: string;
  durationMins: number;
  type: 'focus' | 'break';
}

export interface Note {
  _id: string;
  userId: string;
  subjectId?: string;
  title: string;
  content: string;
  resources: { label: string; url: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsSnapshot {
  _id: string;
  userId: string;
  date: string;
  totalFocusMins: number;
  tasksCompleted: number;
  sessionsCount: number;
  perSubject: { subjectId: string; focusMins: number }[];
}

export interface StreakData {
  current: number;
  longest: number;
  lastActiveDate: string;
}

export interface AnalyticsOverview {
  totalFocusMins: number;
  tasksCompleted: number;
  sessionsCount: number;
  averageFocusLength: number;
  completionRate: number;
  weeklyHeatmap: { date: string; value: number }[];
  subjectBreakdown: { subjectId: string; subjectName: string; focusMins: number; color: string }[];
  taskTrend: { date: string; completed: number }[];
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Form types
export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface TaskForm {
  title: string;
  description?: string;
  subjectId?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dueDate?: string;
  tags: string[];
}

export interface SessionForm {
  title: string;
  description?: string;
  subjectId?: string;
  start: string;
  end: string;
  location?: string;
  recurrence?: {
    freq: 'daily' | 'weekly';
    interval: number;
    byWeekday?: number[];
  };
}

export interface SubjectForm {
  name: string;
  color: string;
  goalHours?: number;
  icon?: string;
}

export interface NoteForm {
  title: string;
  content: string;
  subjectId?: string;
  resources: { label: string; url: string }[];
}

// Store types
export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterForm) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
}

export interface PomodoroState {
  isRunning: boolean;
  currentType: 'focus' | 'break';
  timeLeft: number;
  currentSession: number;
  settings: {
    focusMins: number;
    shortBreakMins: number;
    longBreakMins: number;
    longBreakEvery: number;
  };
  start: () => void;
  pause: () => void;
  reset: () => void;
  skip: () => void;
  updateSettings: (settings: Partial<PomodoroState['settings']>) => void;
}

export interface ThemeState {
  theme: 'light' | 'dark' | 'system';
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
}

// Component props types
export interface TaskCardProps {
  task: Task;
  onUpdate: (task: Task) => void;
  onDelete: (id: string) => void;
}

export interface SessionCardProps {
  session: Session;
  onUpdate: (session: Session) => void;
  onDelete: (id: string) => void;
}

export interface SubjectBadgeProps {
  subject: Subject;
  size?: 'sm' | 'md' | 'lg';
}

// Filter types
export interface TaskFilters {
  status?: Task['status'][];
  priority?: Task['priority'][];
  subjectId?: string;
  dueDate?: string;
  search?: string;
}

export interface SessionFilters {
  subjectId?: string;
  start?: string;
  end?: string;
}

// Calendar types
export interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  backgroundColor?: string;
  extendedProps: {
    session: Session;
  };
}

// Notification types
export interface NotificationData {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: string;
  read: boolean;
}
