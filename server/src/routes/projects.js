import { Router } from 'express';
import {
  listProjects,
  createProject,
  getProject,
  updateProject,
  deleteProject,
  projectValidators,
} from '../controllers/projectController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/', listProjects);
router.post('/', projectValidators, createProject);
router.get('/:id', getProject);
router.put('/:id', projectValidators, updateProject);
router.delete('/:id', deleteProject);

export default router;
