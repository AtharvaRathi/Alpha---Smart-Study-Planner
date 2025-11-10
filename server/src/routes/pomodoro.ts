import { Router } from 'express';
import { PomodoroController } from '../controllers/pomodoroController';
import { validateRequest, pomodoroSchemas } from '../middleware/validation';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

router.post('/log',
  validateRequest(pomodoroSchemas.log),
  PomodoroController.logSession
);

router.get('/logs', PomodoroController.getLogs);

router.get('/stats', PomodoroController.getStats);

router.get('/subject-breakdown', PomodoroController.getSubjectBreakdown);

export default router;
