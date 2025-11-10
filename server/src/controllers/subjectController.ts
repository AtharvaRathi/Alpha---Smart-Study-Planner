import { Response, NextFunction } from 'express';
import { Subject } from '../models/Subject';
import { AuthRequest } from '../middleware/auth';

export class SubjectController {
  static async getSubjects(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const subjects = await Subject.find({ userId }).sort({ createdAt: -1 });

      res.json({ subjects });
    } catch (error) {
      next(error);
    }
  }

  static async getSubject(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const { id } = req.params;

      const subject = await Subject.findOne({ _id: id, userId });
      if (!subject) {
        res.status(404).json({ message: 'Subject not found' });
        return;
      }

      res.json({ subject });
    } catch (error) {
      next(error);
    }
  }

  static async createSubject(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const subjectData = { ...req.body, userId };

      const subject = new Subject(subjectData);
      await subject.save();

      res.status(201).json({
        message: 'Subject created successfully',
        subject
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateSubject(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const { id } = req.params;
      const updates = req.body;

      const subject = await Subject.findOneAndUpdate(
        { _id: id, userId },
        updates,
        { new: true, runValidators: true }
      );

      if (!subject) {
        res.status(404).json({ message: 'Subject not found' });
        return;
      }

      res.json({
        message: 'Subject updated successfully',
        subject
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteSubject(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const { id } = req.params;

      const subject = await Subject.findOneAndDelete({ _id: id, userId });

      if (!subject) {
        res.status(404).json({ message: 'Subject not found' });
        return;
      }

      res.json({
        message: 'Subject deleted successfully',
        subject
      });
    } catch (error) {
      next(error);
    }
  }
}
