import { randomUUID } from 'node:crypto';
import { readJson, writeJson } from '../utils/fileDb.js';
import { dataPath } from '../utils/paths.js';
import { analyzeDrMetrics } from './drService.js';

const SCREENINGS_FILE = dataPath('screenings.json');

const ensureDefaults = async () => {
  const defaults = {
    screenings: [
      {
        id: '8aa7cda4-9ab9-4f8c-a3b7-57575c44d1d9',
        patientId: '0a0ce7bf-3db9-46f7-942d-6907c6504c6d',
        patientName: 'Aarav Mehta',
        recordedBy: 'e77f4ec5-1d70-4d90-87d1-3d6c53a2dd0a',
        recordedAt: new Date().toISOString(),
        metrics: {
          microaneurysms: 28,
          hemorrhages: 12,
          macularEdema: false,
          neovascularization: false,
          visualAcuityLoss: 0.12,
          hbA1c: 7.4,
          systolicBp: 134,
        },
        analysis: analyzeDrMetrics({
          microaneurysms: 28,
          hemorrhages: 12,
          macularEdema: false,
          neovascularization: false,
          visualAcuityLoss: 0.12,
          hbA1c: 7.4,
          systolicBp: 134,
        }),
      },
    ],
  };
  const data = await readJson(SCREENINGS_FILE, defaults);
  if (!data.screenings || !Array.isArray(data.screenings)) {
    await writeJson(SCREENINGS_FILE, defaults);
    return defaults;
  }
  return data;
};

export const listScreenings = async ({ userId, role }) => {
  const data = await ensureDefaults();
  if (role === 'professional') {
    return data.screenings.sort((a, b) => new Date(b.recordedAt) - new Date(a.recordedAt));
  }
  return data.screenings
    .filter((entry) => entry.patientId === userId)
    .sort((a, b) => new Date(b.recordedAt) - new Date(a.recordedAt));
};

export const createScreening = async ({ user, payload }) => {
  const data = await ensureDefaults();
  const metrics = {
    microaneurysms: Number(payload.microaneurysms),
    hemorrhages: Number(payload.hemorrhages),
    macularEdema: payload.macularEdema === 'true' || payload.macularEdema === true,
    neovascularization: payload.neovascularization === 'true' || payload.neovascularization === true,
    visualAcuityLoss: Number(payload.visualAcuityLoss),
    hbA1c: Number(payload.hbA1c),
    systolicBp: Number(payload.systolicBp),
  };

  const analysis = analyzeDrMetrics(metrics);
  const screening = {
    id: randomUUID(),
    patientId: user.role === 'patient' ? user.id : payload.patientId || user.id,
    patientName: payload.patientName || user.name,
    recordedBy: user.id,
    recordedAt: new Date().toISOString(),
    metrics,
    analysis,
  };
  data.screenings.push(screening);
  await writeJson(SCREENINGS_FILE, data);
  return screening;
};
