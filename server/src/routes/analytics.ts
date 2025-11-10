import { Router } from 'express';
import { AnalyticsController } from '../controllers/analyticsController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

router.get('/overview', AnalyticsController.getOverview);

router.get('/export.csv', AnalyticsController.exportData);

export default router;
