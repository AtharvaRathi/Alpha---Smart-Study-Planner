import { Router } from 'express';
import { StreakController } from '../controllers/streakController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

router.get('/', StreakController.getStreak);

export default router;
