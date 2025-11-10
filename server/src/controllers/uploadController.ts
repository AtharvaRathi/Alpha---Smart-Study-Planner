import { Response, NextFunction } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { AuthRequest } from '../middleware/auth';
import { logger } from '../config/logger';

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = process.env.UPLOAD_DIR || 'uploads';
    const fullPath = path.join(process.cwd(), uploadDir);

    // Create directory if it doesn't exist
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
    }

    cb(null, fullPath);
  },
  filename: (req, file, cb) => {
    // Generate unique filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const extension = path.extname(file.originalname);
    const basename = path.basename(file.originalname, extension);
    cb(null, `${basename}-${uniqueSuffix}${extension}`);
  }
});

// File filter
const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'application/pdf',
    'text/plain',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only images, PDFs, and documents are allowed.'));
  }
};

// Configure multer
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

export class UploadController {
  static uploadFile = upload.single('file');

  static async upload(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.file) {
        res.status(400).json({ message: 'No file uploaded' });
        return;
      }

      const userId = req.user?._id;
      const file = req.file;

      // Create file metadata
      const fileData = {
        filename: file.filename,
        originalName: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        path: file.path,
        url: `/uploads/${file.filename}`,
        uploadedBy: userId,
        uploadedAt: new Date()
      };

      logger.info(`File uploaded: ${file.originalname} by user ${userId}`);

      res.status(201).json({
        message: 'File uploaded successfully',
        file: fileData
      });
    } catch (error) {
      next(error);
    }
  }

  static async getFiles(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const uploadDir = process.env.UPLOAD_DIR || 'uploads';
      const fullPath = path.join(process.cwd(), uploadDir);

      if (!fs.existsSync(fullPath)) {
        res.json({ files: [] });
        return;
      }

      // Read directory and filter user's files
      const files = fs.readdirSync(fullPath)
        .filter(filename => filename.includes(userId?.toString() || ''))
        .map(filename => {
          const filePath = path.join(fullPath, filename);
          const stats = fs.statSync(filePath);

          return {
            filename,
            size: stats.size,
            uploadedAt: stats.mtime,
            url: `/uploads/${filename}`
          };
        });

      res.json({ files });
    } catch (error) {
      next(error);
    }
  }

  static async deleteFile(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id;
      const { filename } = req.params;

      if (!filename) {
        res.status(400).json({ message: 'Filename is required' });
        return;
      }

      // Security check: ensure filename contains user ID
      if (!filename.includes(userId?.toString() || '')) {
        res.status(403).json({ message: 'Access denied' });
        return;
      }

      const uploadDir = process.env.UPLOAD_DIR || 'uploads';
      const filePath = path.join(process.cwd(), uploadDir, filename);

      if (!fs.existsSync(filePath)) {
        res.status(404).json({ message: 'File not found' });
        return;
      }

      fs.unlinkSync(filePath);

      logger.info(`File deleted: ${filename} by user ${userId}`);

      res.json({ message: 'File deleted successfully' });
    } catch (error) {
      next(error);
    }
  }
}
