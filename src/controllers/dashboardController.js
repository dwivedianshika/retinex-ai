import { listScreenings } from '../services/screeningService.js';
import { analyzeDrMetrics } from '../services/drService.js';

const buildStats = (screenings = []) => {
  const total = screenings.length;
  const latest = screenings[0];
  const avgScore = total
    ? Math.round(screenings.reduce((sum, entry) => sum + entry.analysis.score, 0) / total)
    : 0;
  const severe = screenings.filter((entry) => entry.analysis.stage !== 'No DR' && entry.analysis.stage !== 'Mild NPDR').length;
  return {
    total,
    avgScore,
    severe,
    latest,
  };
};

export const getDashboard = async (req, res, next) => {
  try {
    console.log('Dashboard access attempt by user:', req.session?.user);
    
    const screenings = await listScreenings({ userId: req.session.user.id, role: req.session.user.role });
    console.log('Screenings loaded:', screenings.length);
    
    const stats = buildStats(screenings);
    const dietPlan = stats.latest ? stats.latest.analysis.diet : analyzeDrMetrics({}).diet;

    console.log('Rendering dashboard...');
    res.render('pages/dashboard', {
      title: 'RETINEX — Dashboard',
      description: 'Your unified RETINEX workspace.',
      screenings,
      stats,
      dietPlan,
    });
    console.log('Dashboard rendered successfully');
  } catch (error) {
    console.error('Dashboard error:', error);
    next(error);
  }
};

export const getProfessionalPortal = async (req, res, next) => {
  try {
    const screenings = await listScreenings({ userId: req.session.user.id, role: 'professional' });
    res.render('pages/professional', {
      title: 'Clinician workspace',
      description: 'Monitor patient screenings, triage high-risk cases, and track population health.',
      screenings,
    });
  } catch (error) {
    next(error);
  }
};

export const getPatientPortal = async (req, res, next) => {
  try {
    const screenings = await listScreenings({ userId: req.session.user.id, role: 'patient' });
    const latest = screenings[0];
    const lastAnalysis = latest ? latest.analysis : analyzeDrMetrics({});
    res.render('pages/patient', {
      title: 'Patient portal',
      description: 'Track eye health, receive personalised diet coaching, and share updates with your specialist.',
      screenings,
      lastAnalysis,
    });
  } catch (error) {
    next(error);
  }
};
