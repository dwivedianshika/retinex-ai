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
    sessionID: req.sessionID,
    message: 'Routing works!',
    timestamp: new Date().toISOString()
  });
});

// Simple dashboard test without auth
router.get('/dashboard-test', (req, res) => {
  res.send(`
    <h1>Dashboard Test</h1>
    <p>If you can see this, routing works!</p>
    <p>Session: ${JSON.stringify(req.session?.user || 'No user')}</p>
    <p>Time: ${new Date().toISOString()}</p>
    <a href="/login">Go to Login</a>
  `);
});

router.get('/dashboard', requireAuth, getDashboard);
router.get('/professional', requireAuth, requireRole('professional'), getProfessionalPortal);
router.get('/patient', requireAuth, requireRole('patient'), getPatientPortal);

export default router;
