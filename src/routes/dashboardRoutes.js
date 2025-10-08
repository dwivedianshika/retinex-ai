import { Router } from 'express';
import {
  getDashboard,
  getProfessionalPortal,
  getPatientPortal,
} from '../controllers/dashboardController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/dashboard', requireAuth, getDashboard);
router.get('/professional', requireAuth, requireRole('professional'), getProfessionalPortal);
router.get('/patient', requireAuth, requireRole('patient'), getPatientPortal);

export default router;
