import { Router } from 'express';
import { SessionController } from '../controllers/sessionController';
import { validateRequest, sessionSchemas } from '../middleware/validation';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

router.get('/', SessionController.getSessions);

router.get('/recurring', SessionController.getRecurringSessions);

router.get('/:id', SessionController.getSession);

router.post('/',
  validateRequest(sessionSchemas.create),
  SessionController.createSession
);

router.put('/:id',
  validateRequest(sessionSchemas.update),
  SessionController.updateSession
);

router.delete('/:id', SessionController.deleteSession);

export default router;
