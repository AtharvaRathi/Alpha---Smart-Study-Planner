import { Response, NextFunction } from 'express';
import { Session } from '../models/Session';
import { AuthRequest } from '../middleware/auth';
import dayjs from 'dayjs';

export class SessionController {
  static async getSessions(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const {
        start,
        end,
        subjectId,
        page = 1,
        limit = 50
      } = req.query;

      const query: any = { userId };

      // Date range filter
      if (start && end) {
        query.start = { $gte: new Date(start as string) };
        query.end = { $lte: new Date(end as string) };
      }

      if (subjectId) query.subjectId = subjectId;

      const sessions = await Session.find(query)
        .populate('subjectId', 'name color')
        .sort({ start: 1 })
        .limit(limit as number)
        .skip((page as number - 1) * (limit as number));

      const total = await Session.countDocuments(query);

      res.json({
        sessions,
        pagination: {
          page: page as number,
          limit: limit as number,
          total,
          pages: Math.ceil(total / (limit as number))
        }
      });
    } catch (error) {
      next(error);
    }
  }

  static async getSession(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const { id } = req.params;

      const session = await Session.findOne({ _id: id, userId }).populate('subjectId', 'name color');
      if (!session) {
        res.status(404).json({ message: 'Session not found' });
        return;
      }

      res.json({ session });
    } catch (error) {
      next(error);
    }
  }

  static async createSession(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const sessionData = { ...req.body, userId };

      const session = new Session(sessionData);
      await session.save();
      await session.populate('subjectId', 'name color');

      res.status(201).json({
        message: 'Session created successfully',
        session
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateSession(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const { id } = req.params;
      const updates = req.body;

      const session = await Session.findOneAndUpdate(
        { _id: id, userId },
        updates,
        { new: true, runValidators: true }
      ).populate('subjectId', 'name color');

      if (!session) {
        res.status(404).json({ message: 'Session not found' });
        return;
      }

      res.json({
        message: 'Session updated successfully',
        session
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteSession(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const { id } = req.params;

      const session = await Session.findOneAndDelete({ _id: id, userId });

      if (!session) {
        res.status(404).json({ message: 'Session not found' });
        return;
      }

      res.json({
        message: 'Session deleted successfully',
        session
      });
    } catch (error) {
      next(error);
    }
  }

  static async getRecurringSessions(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const { start, end } = req.query;

      if (!start || !end) {
        res.status(400).json({ message: 'Start and end dates are required' });
        return;
      }

      const startDate = dayjs(start as string);
      const endDate = dayjs(end as string);

      // Get all recurring sessions
      const recurringSessions = await Session.find({
        userId,
        recurrence: { $exists: true }
      }).populate('subjectId', 'name color');

      const expandedSessions = [];

      for (const session of recurringSessions) {
        const instances = this.expandRecurringSession(session, startDate, endDate);
        expandedSessions.push(...instances);
      }

      res.json({ sessions: expandedSessions });
    } catch (error) {
      next(error);
    }
  }

  private static expandRecurringSession(session: any, startDate: dayjs.Dayjs, endDate: dayjs.Dayjs): any[] {
    const instances: any[] = [];
    const recurrence = session.recurrence;

    if (!recurrence) return instances;

    let currentDate = dayjs(session.start);
    const sessionDuration = dayjs(session.end).diff(dayjs(session.start), 'minute');

    while (currentDate.isBefore(endDate) || currentDate.isSame(endDate, 'day')) {
      if (currentDate.isAfter(startDate) || currentDate.isSame(startDate, 'day')) {
        // Check if this instance falls within the requested date range
        if (currentDate.isAfter(startDate.subtract(1, 'day')) && currentDate.isBefore(endDate.add(1, 'day'))) {
          instances.push({
            ...session.toObject(),
            _id: `${session._id}_${currentDate.format('YYYY-MM-DD')}`,
            start: currentDate.toDate(),
            end: currentDate.add(sessionDuration, 'minute').toDate(),
            isRecurringInstance: true,
            originalSessionId: session._id
          });
        }
      }

      // Calculate next occurrence
      if (recurrence.freq === 'daily') {
        currentDate = currentDate.add(recurrence.interval, 'day');
      } else if (recurrence.freq === 'weekly') {
        currentDate = currentDate.add(recurrence.interval, 'week');
      }
    }

    return instances;
  }
}
