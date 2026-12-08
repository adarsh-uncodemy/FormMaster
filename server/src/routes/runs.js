import { Router } from 'express';
import {
  createRun,
  listRuns,
  getRun,
  createRunValidators,
} from '../controllers/runController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/', listRuns);
router.post('/', createRunValidators, createRun);
router.get('/:id', getRun);

export default router;
