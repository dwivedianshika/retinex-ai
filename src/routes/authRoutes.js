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

// Root route - redirect authenticated users to dashboard
router.get('/', (req, res) => {
  if (req.session?.user) {
    res.redirect('/dashboard');
    return;
  }
  res.redirect('/login');
});

router.get('/login', requireGuest, getLogin);
router.post('/login', postLogin);

router.get('/register', requireGuest, getRegister);
router.post('/register', postRegister);

router.post('/logout', logout);

export default router;
