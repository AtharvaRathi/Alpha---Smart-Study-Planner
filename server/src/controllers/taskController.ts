import { Response, NextFunction } from 'express';
import { Task } from '../models/Task';
import { AuthRequest } from '../middleware/auth';

export class TaskController {
  static async getTasks(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const {
        status,
        priority,
        subjectId,
        dueDate,
        search,
        page = 1,
        limit = 20
      } = req.query;

      const query: any = { userId };

      // Apply filters
      if (status) query.status = status;
      if (priority) query.priority = priority;
      if (subjectId) query.subjectId = subjectId;
      if (dueDate) {
        const date = new Date(dueDate as string);
        query.dueDate = {
          $gte: new Date(date.getFullYear(), date.getMonth(), date.getDate()),
          $lt: new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1)
        };
      }

      // Search functionality
      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { tags: { $in: [new RegExp(search as string, 'i')] } }
        ];
      }

      const tasks = await Task.find(query)
        .populate('subjectId', 'name color')
        .sort({ createdAt: -1 })
        .limit(limit as number)
        .skip((page as number - 1) * (limit as number));

      const total = await Task.countDocuments(query);

      res.json({
        tasks,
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

  static async getTask(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const { id } = req.params;

      const task = await Task.findOne({ _id: id, userId }).populate('subjectId', 'name color');
      if (!task) {
        res.status(404).json({ message: 'Task not found' });
        return;
      }

      res.json({ task });
    } catch (error) {
      next(error);
    }
  }

  static async createTask(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const taskData = { ...req.body, userId };

      const task = new Task(taskData);
      await task.save();
      await task.populate('subjectId', 'name color');

      res.status(201).json({
        message: 'Task created successfully',
        task
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateTask(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const { id } = req.params;
      const updates = req.body;

      const task = await Task.findOneAndUpdate(
        { _id: id, userId },
        updates,
        { new: true, runValidators: true }
      ).populate('subjectId', 'name color');

      if (!task) {
        res.status(404).json({ message: 'Task not found' });
        return;
      }

      res.json({
        message: 'Task updated successfully',
        task
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteTask(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const { id } = req.params;

      const task = await Task.findOneAndDelete({ _id: id, userId });

      if (!task) {
        res.status(404).json({ message: 'Task not found' });
        return;
      }

      res.json({
        message: 'Task deleted successfully',
        task
      });
    } catch (error) {
      next(error);
    }
  }

  static async bulkUpdateTasks(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const { taskIds, updates } = req.body;

      const result = await Task.updateMany(
        { _id: { $in: taskIds }, userId },
        updates,
        { runValidators: true }
      );

      res.json({
        message: `${result.modifiedCount} tasks updated successfully`,
        modifiedCount: result.modifiedCount
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateStatus(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const { id } = req.params;
      const { status } = req.body;

      const task = await Task.findOneAndUpdate(
        { _id: id, userId },
        { status },
        { new: true, runValidators: true }
      ).populate('subjectId', 'name color');

      if (!task) {
        res.status(404).json({ message: 'Task not found' });
        return;
      }

      res.json({
        message: 'Task status updated successfully',
        task
      });
    } catch (error) {
      next(error);
    }
  }

  static async getTaskStats(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;

      const stats = await Task.aggregate([
        { $match: { userId } },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            todo: { $sum: { $cond: [{ $eq: ['$status', 'todo'] }, 1, 0] } },
            inProgress: { $sum: { $cond: [{ $eq: ['$status', 'in_progress'] }, 1, 0] } },
            done: { $sum: { $cond: [{ $eq: ['$status', 'done'] }, 1, 0] } },
            urgent: { $sum: { $cond: [{ $eq: ['$priority', 'urgent'] }, 1, 0] } },
            high: { $sum: { $cond: [{ $eq: ['$priority', 'high'] }, 1, 0] } },
            medium: { $sum: { $cond: [{ $eq: ['$priority', 'medium'] }, 1, 0] } },
            low: { $sum: { $cond: [{ $eq: ['$priority', 'low'] }, 1, 0] } }
          }
        }
      ]);

      const result = stats[0] || {
        total: 0,
        todo: 0,
        inProgress: 0,
        done: 0,
        urgent: 0,
        high: 0,
        medium: 0,
        low: 0
      };

      res.json({ stats: result });
    } catch (error) {
      next(error);
    }
  }
}
