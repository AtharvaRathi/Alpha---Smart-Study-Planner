import { Router } from 'express';
import { SubjectController } from '../controllers/subjectController';
import { validateRequest, subjectSchemas } from '../middleware/validation';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

router.get('/', SubjectController.getSubjects);

router.get('/:id', SubjectController.getSubject);

router.post('/',
  validateRequest(subjectSchemas.create),
  SubjectController.createSubject
);

router.put('/:id',
  validateRequest(subjectSchemas.update),
  SubjectController.updateSubject
);

router.delete('/:id', SubjectController.deleteSubject);

export default router;
