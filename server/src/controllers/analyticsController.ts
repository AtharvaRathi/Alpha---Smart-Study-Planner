import { Response, NextFunction } from 'express';
import { AnalyticsSnapshot } from '../models/AnalyticsSnapshot';
import { PomodoroLog } from '../models/PomodoroLog';
import { Task } from '../models/Task';
import { Session } from '../models/Session';
import { AuthRequest } from '../middleware/auth';
import dayjs from 'dayjs';

export class AnalyticsController {
  static async getOverview(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const { range = 7 } = req.query;
      const days = parseInt(range as string);

      const endDate = dayjs().endOf('day');
      const startDate = endDate.subtract(days - 1, 'day').startOf('day');

      // Get focus time by subject
      const focusBySubject = await PomodoroLog.aggregate([
        {
          $match: {
            userId,
            type: 'focus',
            startedAt: {
              $gte: startDate.toDate(),
              $lte: endDate.toDate()
            }
          }
        },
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
            focusMins: { $sum: '$durationMins' }
          }
        },
        {
          $project: {
            subjectId: '$_id',
            subjectName: 1,
            subjectColor: 1,
            focusMins: 1,
            _id: 0
          }
        },
        { $sort: { focusMins: -1 } }
      ]);

      // Get task completion stats
      const taskStats = await Task.aggregate([
        {
          $match: {
            userId,
            updatedAt: {
              $gte: startDate.toDate(),
              $lte: endDate.toDate()
            }
          }
        },
        {
          $group: {
            _id: null,
            totalTasks: { $sum: 1 },
            completedTasks: {
              $sum: {
                $cond: [
                  { $eq: ['$status', 'done'] },
                  1,
                  0
                ]
              }
            }
          }
        }
      ]);

      // Get session stats
      const sessionStats = await Session.aggregate([
        {
          $match: {
            userId,
            start: {
              $gte: startDate.toDate(),
              $lte: endDate.toDate()
            }
          }
        },
        {
          $group: {
            _id: null,
            totalSessions: { $sum: 1 },
            totalDuration: {
              $sum: {
                $divide: [
                  { $subtract: ['$end', '$start'] },
                  1000 * 60 // Convert to minutes
                ]
              }
            }
          }
        }
      ]);

      // Get daily breakdown for heatmap
      const dailyBreakdown = await PomodoroLog.aggregate([
        {
          $match: {
            userId,
            type: 'focus',
            startedAt: {
              $gte: startDate.toDate(),
              $lte: endDate.toDate()
            }
          }
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: '%Y-%m-%d',
                date: '$startedAt'
              }
            },
            focusMins: { $sum: '$durationMins' }
          }
        },
        {
          $project: {
            date: '$_id',
            focusMins: 1,
            _id: 0
          }
        },
        { $sort: { date: 1 } }
      ]);

      const taskResult = taskStats[0] || { totalTasks: 0, completedTasks: 0 };
      const sessionResult = sessionStats[0] || { totalSessions: 0, totalDuration: 0 };

      const overview = {
        period: {
          start: startDate.format('YYYY-MM-DD'),
          end: endDate.format('YYYY-MM-DD'),
          days
        },
        focusBySubject,
        taskStats: {
          total: taskResult.totalTasks,
          completed: taskResult.completedTasks,
          completionRate: taskResult.totalTasks > 0
            ? Math.round((taskResult.completedTasks / taskResult.totalTasks) * 100)
            : 0
        },
        sessionStats: {
          total: sessionResult.totalSessions,
          totalDuration: Math.round(sessionResult.totalDuration)
        },
        dailyBreakdown
      };

      res.json({ overview });
    } catch (error) {
      next(error);
    }
  }

  static async exportData(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const { type, start, end } = req.query;

      let data: any[] = [];
      let filename = '';

      const startDate = start ? new Date(start as string) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const endDate = end ? new Date(end as string) : new Date();

      if (type === 'sessions') {
        data = await Session.find({
          userId,
          start: { $gte: startDate, $lte: endDate }
        }).populate('subjectId', 'name');
        filename = 'sessions.csv';
      } else if (type === 'tasks') {
        data = await Task.find({
          userId,
          createdAt: { $gte: startDate, $lte: endDate }
        }).populate('subjectId', 'name');
        filename = 'tasks.csv';
      } else if (type === 'pomodoro') {
        data = await PomodoroLog.find({
          userId,
          startedAt: { $gte: startDate, $lte: endDate }
        }).populate('subjectId', 'name');
        filename = 'pomodoro.csv';
      }

      // Convert to CSV
      if (data.length === 0) {
        res.status(404).json({ message: 'No data found for export' });
        return;
      }

      const csvData = this.convertToCSV(data, type as string);

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.send(csvData);
    } catch (error) {
      next(error);
    }
  }

  private static convertToCSV(data: any[], type: string): string {
    if (data.length === 0) return '';

    const headers: { [key: string]: string } = {
      sessions: 'Title,Subject,Start,End,Description,Location',
      tasks: 'Title,Subject,Description,Priority,Status,Due Date,Created At',
      pomodoro: 'Subject,Started At,Ended At,Duration (mins),Type'
    };

    const header = headers[type] || Object.keys(data[0]).join(',');

    const rows = data.map(item => {
      switch (type) {
        case 'sessions':
          return [
            item.title || '',
            item.subjectId?.name || '',
            item.start,
            item.end,
            item.description || '',
            item.location || ''
          ].map(field => `"${field}"`).join(',');
        case 'tasks':
          return [
            item.title || '',
            item.subjectId?.name || '',
            item.description || '',
            item.priority || '',
            item.status || '',
            item.dueDate || '',
            item.createdAt
          ].map(field => `"${field}"`).join(',');
        case 'pomodoro':
          return [
            item.subjectId?.name || '',
            item.startedAt,
            item.endedAt,
            item.durationMins,
            item.type
          ].map(field => `"${field}"`).join(',');
        default:
          return Object.values(item).map(field => `"${field}"`).join(',');
      }
    });

    return [header, ...rows].join('\n');
  }
}
