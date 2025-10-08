import { Router } from 'express';
import {
  getDashboard,
  getProfessionalPortal,
  getPatientPortal,
} from '../controllers/dashboardController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

// Debug route to check if routing works
router.get('/test', (req, res) => {
  res.json({ 
    status: 'ok', 
    user: req.session?.user || null,
    message: 'Routing works!'
  });
});

router.get('/dashboard', requireAuth, getDashboard);
router.get('/professional', requireAuth, requireRole('professional'), getProfessionalPortal);
router.get('/patient', requireAuth, requireRole('patient'), getPatientPortal);

export default router;
