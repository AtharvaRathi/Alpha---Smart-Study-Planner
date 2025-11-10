import { Response, NextFunction } from 'express';
import { PomodoroLog } from '../models/PomodoroLog';
import { AuthRequest } from '../middleware/auth';

export class PomodoroController {
  static async logSession(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const { subjectId, startedAt, endedAt, durationMins, type } = req.body;

      const log = new PomodoroLog({
        userId,
        subjectId,
        startedAt: new Date(startedAt),
        endedAt: new Date(endedAt),
        durationMins,
        type
      });

      await log.save();
      await log.populate('subjectId', 'name color');

      res.status(201).json({
        message: 'Pomodoro session logged successfully',
        log
      });
    } catch (error) {
      next(error);
    }
  }

  static async getLogs(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const {
        start,
        end,
        subjectId,
        type,
        page = 1,
        limit = 50
      } = req.query;

      const query: any = { userId };

      // Date range filter
      if (start && end) {
        query.startedAt = {
          $gte: new Date(start as string),
          $lte: new Date(end as string)
        };
      }

      if (subjectId) query.subjectId = subjectId;
      if (type) query.type = type;

      const logs = await PomodoroLog.find(query)
        .populate('subjectId', 'name color')
        .sort({ startedAt: -1 })
        .limit(limit as number)
        .skip((page as number - 1) * (limit as number));

      const total = await PomodoroLog.countDocuments(query);

      res.json({
        logs,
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

  static async getStats(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const { start, end } = req.query;

      const matchStage: any = { userId };
      if (start && end) {
        matchStage.startedAt = {
          $gte: new Date(start as string),
          $lte: new Date(end as string)
        };
      }

      const stats = await PomodoroLog.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: null,
            totalSessions: { $sum: 1 },
            totalFocusMins: {
              $sum: {
                $cond: [
                  { $eq: ['$type', 'focus'] },
                  '$durationMins',
                  0
                ]
              }
            },
            totalBreakMins: {
              $sum: {
                $cond: [
                  { $eq: ['$type', 'break'] },
                  '$durationMins',
                  0
                ]
              }
            },
            averageFocusMins: {
              $avg: {
                $cond: [
                  { $eq: ['$type', 'focus'] },
                  '$durationMins',
                  null
                ]
              }
            },
            focusSessions: {
              $sum: {
                $cond: [
                  { $eq: ['$type', 'focus'] },
                  1,
                  0
                ]
              }
            },
            breakSessions: {
              $sum: {
                $cond: [
                  { $eq: ['$type', 'break'] },
                  1,
                  0
                ]
              }
            }
          }
        }
      ]);

      const result = stats[0] || {
        totalSessions: 0,
        totalFocusMins: 0,
        totalBreakMins: 0,
        averageFocusMins: 0,
        focusSessions: 0,
        breakSessions: 0
      };

      res.json({ stats: result });
    } catch (error) {
      next(error);
    }
  }

  static async getSubjectBreakdown(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const { start, end } = req.query;

      const matchStage: any = { userId, type: 'focus' };
      if (start && end) {
        matchStage.startedAt = {
          $gte: new Date(start as string),
          $lte: new Date(end as string)
        };
      }

      const breakdown = await PomodoroLog.aggregate([
        { $match: matchStage },
        {
          $lookup: {
            from: 'subjects',
            localField: 'subjectId',
            foreignField: '_id',
            as: 'subject'
          }
        },
        {
          $unwind: {
            path: '$subject',
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $group: {
            _id: '$subjectId',
            subjectName: { $first: '$subject.name' },
            subjectColor: { $first: '$subject.color' },
            totalMins: { $sum: '$durationMins' },
            sessions: { $sum: 1 }
          }
        },
        {
          $project: {
            subjectId: '$_id',
            subjectName: 1,
            subjectColor: 1,
            totalMins: 1,
            sessions: 1,
            _id: 0
          }
        },
        { $sort: { totalMins: -1 } }
      ]);

      res.json({ breakdown });
    } catch (error) {
      next(error);
    }
  }
}
