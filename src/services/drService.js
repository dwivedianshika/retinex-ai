import { buildDietPlan } from './dietService.js';

const DR_LEVELS = [
  {
    name: 'No DR',
    maxScore: 20,
    guidance: 'Continue annual screening and maintain tight glucose, lipid, and blood pressure control.',
    followUp: 'Review in 12 months unless symptoms change.',
  },
  {
    name: 'Mild NPDR',
    maxScore: 40,
    guidance: 'Microaneurysms detected; reinforce glycaemic management and schedule closer monitoring.',
    followUp: 'Dilated fundus exam in 6-9 months.',
  },
  {
    name: 'Moderate NPDR',
    maxScore: 60,
    guidance: 'Worsening lesions; refer for comprehensive retinal evaluation and consider OCT imaging.',
    followUp: 'Follow-up in 3-6 months with retinal specialist.',
  },
  {
    name: 'Severe NPDR',
    maxScore: 80,
    guidance: 'Extensive intraretinal hemorrhages or venous beading; urgent retina consult recommended.',
    followUp: 'Consult within 4 weeks; consider anti-VEGF therapy if macular edema present.',
  },
  {
    name: 'Proliferative DR',
    maxScore: Infinity,
    guidance: 'Neovascularization or vitreous hemorrhage present; urgent treatment (laser/anti-VEGF) indicated.',
    followUp: 'Immediate retina specialist involvement, weekly until stabilised.',
  },
];

const NORMALISE = {
  microaneurysms: (value) => Math.min(Math.max(Number(value) || 0, 0), 150),
  hemorrhages: (value) => Math.min(Math.max(Number(value) || 0, 0), 150),
  macularEdema: (value) => Boolean(value),
  neovascularization: (value) => Boolean(value),
  visualAcuityLoss: (value) => Math.min(Math.max(Number(value) || 0, 0), 1),
  hbA1c: (value) => Math.min(Math.max(Number(value) || 0, 0), 15),
  systolicBp: (value) => Math.min(Math.max(Number(value) || 0, 0), 220),
};

const computeScore = (metrics) => {
  const microaneurysms = NORMALISE.microaneurysms(metrics.microaneurysms);
  const hemorrhages = NORMALISE.hemorrhages(metrics.hemorrhages);
  const visualAcuityLoss = NORMALISE.visualAcuityLoss(metrics.visualAcuityLoss);
  const macularEdema = NORMALISE.macularEdema(metrics.macularEdema);
  const neovascularization = NORMALISE.neovascularization(metrics.neovascularization);
  const hbA1c = NORMALISE.hbA1c(metrics.hbA1c || 7);
  const systolicBp = NORMALISE.systolicBp(metrics.systolicBp || 130);

  const lesionWeight = microaneurysms * 0.25 + hemorrhages * 0.35;
  const visionWeight = visualAcuityLoss * 25;
  const systemicWeight = Math.max(0, (hbA1c - 7) * 3) + Math.max(0, (systolicBp - 130) * 0.2);
  const edemaWeight = macularEdema ? 18 : 0;
  const neoWeight = neovascularization ? 35 : 0;

  return Math.round(lesionWeight + visionWeight + systemicWeight + edemaWeight + neoWeight);
};

const determineStage = (score) => {
  return DR_LEVELS.find((level) => score <= level.maxScore) || DR_LEVELS[DR_LEVELS.length - 1];
};

export const analyzeDrMetrics = (metrics) => {
  const score = computeScore(metrics);
  const level = determineStage(score);
  const dietPlan = buildDietPlan(level.name);

  return {
    score,
    stage: level.name,
    guidance: level.guidance,
    followUp: level.followUp,
    diet: dietPlan,
  };
};
