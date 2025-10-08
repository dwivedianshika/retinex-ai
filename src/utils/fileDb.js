import { readFile, writeFile } from 'node:fs/promises';

// In-memory storage for production (Vercel read-only file system)
const memoryStore = new Map();

const isProduction = process.env.NODE_ENV === 'production';

export const readJson = async (filePath, defaultValue) => {
  // Use in-memory storage in production
  if (isProduction) {
    if (memoryStore.has(filePath)) {
      return structuredClone(memoryStore.get(filePath));
    }
    if (defaultValue !== undefined) {
      memoryStore.set(filePath, structuredClone(defaultValue));
      return structuredClone(defaultValue);
    }
    return null;
  }

  // Use file system in development
  try {
    const raw = await readFile(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (error) {
    if (error.code === 'ENOENT') {
      if (defaultValue !== undefined) {
        await writeJson(filePath, defaultValue);
        return structuredClone(defaultValue);
      }
      return null;
    }
    throw error;
  }
};

export const writeJson = async (filePath, data) => {
  // Use in-memory storage in production
  if (isProduction) {
    memoryStore.set(filePath, structuredClone(data));
    return;
  }

  // Use file system in development
  const payload = `${JSON.stringify(data, null, 2)}\n`;
  await writeFile(filePath, payload, 'utf8');
};
