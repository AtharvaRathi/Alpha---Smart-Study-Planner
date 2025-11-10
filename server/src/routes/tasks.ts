import { Router } from 'express';
import { TaskController } from '../controllers/taskController';
import { validateRequest, taskSchemas } from '../middleware/validation';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

router.get('/', TaskController.getTasks);

router.get('/stats', TaskController.getTaskStats);

router.post('/',
  validateRequest(taskSchemas.create),
  TaskController.createTask
);

// More specific routes should come before general ones
router.patch('/:id/status',
  validateRequest(taskSchemas.updateStatus),
  TaskController.updateStatus
);

router.get('/:id', TaskController.getTask);

router.put('/:id',
  validateRequest(taskSchemas.update),
  TaskController.updateTask
);

router.delete('/:id', TaskController.deleteTask);

router.post('/bulk-update',
  validateRequest(taskSchemas.bulkUpdate),
  TaskController.bulkUpdateTasks
);

export default router;
