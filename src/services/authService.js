import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { readJson, writeJson } from '../utils/fileDb.js';
import { dataPath } from '../utils/paths.js';

const USERS_FILE = dataPath('users.json');

const ensureDefaults = async () => {
  const defaults = {
    users: [
      {
        id: 'e77f4ec5-1d70-4d90-87d1-3d6c53a2dd0a',
        name: 'Dr. Laila Nair',
        email: 'laila@retinex.health',
        passwordHash: bcrypt.hashSync('DrLaila#2024', 12),
        role: 'professional',
      },
      {
        id: '0a0ce7bf-3db9-46f7-942d-6907c6504c6d',
        name: 'Aarav Mehta',
        email: 'aarav@example.com',
        passwordHash: bcrypt.hashSync('Aarav123!', 12),
        role: 'patient',
      },
    ],
  };
  const data = await readJson(USERS_FILE, defaults);
  if (!data.users || !Array.isArray(data.users)) {
    await writeJson(USERS_FILE, defaults);
    return defaults;
  }
  return data;
};

export const registerUser = async ({ name, email, password, role }) => {
  const data = await ensureDefaults();
  const normalizedEmail = email.trim().toLowerCase();
  const existing = data.users.find((user) => user.email === normalizedEmail);
  if (existing) {
    const error = new Error('An account with that email already exists.');
    error.name = 'AuthError';
    throw error;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = {
    id: randomUUID(),
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role,
  };
  data.users.push(user);
  await writeJson(USERS_FILE, data);
  return user;
};

export const loginUser = async (email, password) => {
  const data = await ensureDefaults();
  const normalizedEmail = email.trim().toLowerCase();
  const user = data.users.find((entry) => entry.email === normalizedEmail);
  if (!user) {
    const error = new Error('We couldn\'t find an account with that email.');
    error.name = 'AuthError';
    throw error;
  }
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    const error = new Error('Incorrect password. Please try again.');
    error.name = 'AuthError';
    throw error;
  }
  return user;
};

export const getUserById = async (id) => {
  const data = await ensureDefaults();
  return data.users.find((user) => user.id === id) || null;
};
