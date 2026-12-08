import { Router } from 'express';
import {
  register,
  login,
  me,
  registerValidators,
  loginValidators,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.post('/register', registerValidators, register);
router.post('/login', loginValidators, login);
router.get('/me', protect, me);

export default router;
