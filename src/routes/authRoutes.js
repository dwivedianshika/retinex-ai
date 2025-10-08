import { Router } from 'express';
import {
  getLogin,
  postLogin,
  getRegister,
  postRegister,
  logout,
} from '../controllers/authController.js';
import { requireGuest } from '../middleware/auth.js';

const router = Router();

router.get('/', requireGuest, getLogin);
router.get('/login', requireGuest, getLogin);
router.post('/login', postLogin);

router.get('/register', requireGuest, getRegister);
router.post('/register', postRegister);

router.post('/logout', logout);

export default router;
