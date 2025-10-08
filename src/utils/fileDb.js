import { readFile, writeFile } from 'node:fs/promises';

export const readJson = async (filePath, defaultValue) => {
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
  const payload = `${JSON.stringify(data, null, 2)}\n`;
  await writeFile(filePath, payload, 'utf8');
};
