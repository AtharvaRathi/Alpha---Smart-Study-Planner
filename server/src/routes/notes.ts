import { Router } from 'express';
import { NoteController } from '../controllers/noteController';
import { validateRequest, noteSchemas } from '../middleware/validation';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

router.get('/', NoteController.getNotes);

router.get('/:id', NoteController.getNote);

router.post('/',
  validateRequest(noteSchemas.create),
  NoteController.createNote
);

router.put('/:id',
  validateRequest(noteSchemas.update),
  NoteController.updateNote
);

router.delete('/:id', NoteController.deleteNote);

export default router;
