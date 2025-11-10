import { Router } from 'express';
import { UploadController } from '../controllers/uploadController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

router.post('/', UploadController.uploadFile, UploadController.upload);

router.get('/', UploadController.getFiles);

router.delete('/:filename', UploadController.deleteFile);

export default router;
