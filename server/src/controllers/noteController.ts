import { Response, NextFunction } from 'express';
import { Note } from '../models/Note';
import { AuthRequest } from '../middleware/auth';

export class NoteController {
  static async getNotes(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const {
        subjectId,
        search,
        page = 1,
        limit = 20
      } = req.query;

      const query: any = { userId };

      if (subjectId) query.subjectId = subjectId;

      // Search functionality
      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { content: { $regex: search, $options: 'i' } }
        ];
      }

      const notes = await Note.find(query)
        .populate('subjectId', 'name color')
        .sort({ updatedAt: -1 })
        .limit(limit as number)
        .skip((page as number - 1) * (limit as number));

      const total = await Note.countDocuments(query);

      res.json({
        notes,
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

  static async getNote(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const { id } = req.params;

      const note = await Note.findOne({ _id: id, userId }).populate('subjectId', 'name color');
      if (!note) {
        res.status(404).json({ message: 'Note not found' });
        return;
      }

      res.json({ note });
    } catch (error) {
      next(error);
    }
  }

  static async createNote(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const noteData = { ...req.body, userId };

      const note = new Note(noteData);
      await note.save();
      await note.populate('subjectId', 'name color');

      res.status(201).json({
        message: 'Note created successfully',
        note
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateNote(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const { id } = req.params;
      const updates = req.body;

      const note = await Note.findOneAndUpdate(
        { _id: id, userId },
        updates,
        { new: true, runValidators: true }
      ).populate('subjectId', 'name color');

      if (!note) {
        res.status(404).json({ message: 'Note not found' });
        return;
      }

      res.json({
        message: 'Note updated successfully',
        note
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteNote(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const { id } = req.params;

      const note = await Note.findOneAndDelete({ _id: id, userId });

      if (!note) {
        res.status(404).json({ message: 'Note not found' });
        return;
      }

      res.json({
        message: 'Note deleted successfully',
        note
      });
    } catch (error) {
      next(error);
    }
  }
}
