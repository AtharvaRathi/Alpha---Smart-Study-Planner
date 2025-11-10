import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { AppError } from './errorHandler';

export const validateRequest = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const formattedErrors = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message
        }));

        const appError: AppError = new Error('Validation failed');
        appError.statusCode = 400;
        appError.code = 'VALIDATION_ERROR';
        appError.details = formattedErrors;

        next(appError);
      } else {
        next(error);
      }
    }
  };
};

// Common validation schemas
export const userSchemas = {
  register: z.object({
    name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
    email: z.string().email('Invalid email format'),
    password: z.string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one lowercase letter, one uppercase letter, and one number')
  }),

  login: z.object({
    email: z.string().email('Invalid email format'),
    password: z.string().min(1, 'Password is required')
  }),

  forgotPassword: z.object({
    email: z.string().email('Invalid email format')
  }),

  resetPassword: z.object({
    token: z.string().min(1, 'Reset token is required'),
    password: z.string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one lowercase letter, one uppercase letter, and one number')
  }),

  updateProfile: z.object({
    name: z.string().min(1, 'Name is required').max(100, 'Name too long').optional(),
    preferences: z.object({
      theme: z.enum(['light', 'dark', 'system']).optional(),
      pomodoro: z.object({
        focusMins: z.number().min(1).max(60).optional(),
        shortBreakMins: z.number().min(1).max(30).optional(),
        longBreakMins: z.number().min(1).max(60).optional(),
        longBreakEvery: z.number().min(1).max(10).optional()
      }).optional(),
      timezone: z.string().optional()
    }).optional()
  }).refine(data => Object.keys(data).length > 0, 'At least one field must be provided'),

  changePassword: z.object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one lowercase letter, one uppercase letter, and one number')
  })
};

export const subjectSchemas = {
  create: z.object({
    name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
    color: z.string().regex(/^#[0-9A-F]{6}$/i, 'Invalid color format'),
    goalHours: z.number().min(0).max(168).optional(),
    icon: z.string().max(50).optional()
  }),

  update: z.object({
    name: z.string().min(1, 'Name is required').max(100, 'Name too long').optional(),
    color: z.string().regex(/^#[0-9A-F]{6}$/i, 'Invalid color format').optional(),
    goalHours: z.number().min(0).max(168).optional(),
    icon: z.string().max(50).optional()
  }).refine(data => Object.keys(data).length > 0, 'At least one field must be provided')
};

export const taskSchemas = {
  create: z.object({
    title: z.string().min(1, 'Title is required').max(200, 'Title too long'),
    description: z.string().max(2000).optional(),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
    dueDate: z.string().datetime().optional(),
    subjectId: z.string().optional(),
    tags: z.array(z.string().max(50)).optional(),
    subtasks: z.array(z.object({
      title: z.string().min(1, 'Subtask title is required').max(200, 'Title too long'),
      done: z.boolean().optional()
    })).optional()
  }),

  update: z.object({
    title: z.string().min(1, 'Title is required').max(200, 'Title too long').optional(),
    description: z.string().max(2000).optional(),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
    status: z.enum(['todo', 'in_progress', 'done']).optional(),
    dueDate: z.string().datetime().optional(),
    subjectId: z.string().optional(),
    tags: z.array(z.string().max(50)).optional(),
    subtasks: z.array(z.object({
      title: z.string().min(1, 'Subtask title is required').max(200, 'Title too long'),
      done: z.boolean().optional()
    })).optional()
  }).refine(data => Object.keys(data).length > 0, 'At least one field must be provided'),

  bulkUpdate: z.object({
    taskIds: z.array(z.string()).min(1, 'At least one task ID required'),
    updates: z.object({
      status: z.enum(['todo', 'in_progress', 'done']).optional(),
      priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
      subjectId: z.string().optional()
    }).refine(data => Object.keys(data).length > 0, 'At least one update field required')
  }),

  updateStatus: z.object({
    status: z.enum(['todo', 'in_progress', 'done'], {
      required_error: 'Status is required',
      invalid_type_error: 'Status must be one of: todo, in_progress, done'
    })
  })
};

export const sessionSchemas = {
  create: z.object({
    title: z.string().min(1, 'Title is required').max(200, 'Title too long'),
    description: z.string().max(1000).optional(),
    start: z.string().datetime('Invalid start datetime'),
    end: z.string().datetime('Invalid end datetime'),
    location: z.string().max(300).optional(),
    subjectId: z.string().optional(),
    recurrence: z.object({
      freq: z.enum(['daily', 'weekly']),
      interval: z.number().min(1).max(365),
      byWeekday: z.array(z.number().min(0).max(6)).optional()
    }).optional()
  }).refine(data => new Date(data.end) > new Date(data.start), 'End time must be after start time'),

  update: z.object({
    title: z.string().min(1, 'Title is required').max(200, 'Title too long').optional(),
    description: z.string().max(1000).optional(),
    start: z.string().datetime('Invalid start datetime').optional(),
    end: z.string().datetime('Invalid end datetime').optional(),
    location: z.string().max(300).optional(),
    subjectId: z.string().optional(),
    recurrence: z.object({
      freq: z.enum(['daily', 'weekly']),
      interval: z.number().min(1).max(365),
      byWeekday: z.array(z.number().min(0).max(6)).optional()
    }).optional()
  }).refine(data => {
    if (data.start && data.end) {
      return new Date(data.end) > new Date(data.start);
    }
    return true;
  }, 'End time must be after start time')
};

export const pomodoroSchemas = {
  log: z.object({
    subjectId: z.string().optional(),
    startedAt: z.string().datetime('Invalid start datetime'),
    endedAt: z.string().datetime('Invalid end datetime'),
    durationMins: z.number().min(1).max(120),
    type: z.enum(['focus', 'break'])
  }).refine(data => new Date(data.endedAt) > new Date(data.startedAt), 'End time must be after start time')
};

export const noteSchemas = {
  create: z.object({
    title: z.string().min(1, 'Title is required').max(200, 'Title too long'),
    content: z.string().min(1, 'Content is required').max(50000, 'Content too long'),
    subjectId: z.string().optional(),
    resources: z.array(z.object({
      label: z.string().min(1, 'Label is required').max(200, 'Label too long'),
      url: z.string().url('Invalid URL')
    })).optional()
  }),

  update: z.object({
    title: z.string().min(1, 'Title is required').max(200, 'Title too long').optional(),
    content: z.string().min(1, 'Content is required').max(50000, 'Content too long').optional(),
    subjectId: z.string().optional(),
    resources: z.array(z.object({
      label: z.string().min(1, 'Label is required').max(200, 'Label too long'),
      url: z.string().url('Invalid URL')
    })).optional()
  }).refine(data => Object.keys(data).length > 0, 'At least one field must be provided')
};
