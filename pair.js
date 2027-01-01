import fs from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import { promisify } from 'node:util';

const gzip = promisify(zlib.gzip);
const gunzip = promisify(zlib.gunzip);

async function walk(dir, base = dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walk(full, base));
    else if (entry.isFile()) {
      const relative = path.relative(base, full).split(path.sep).join('/');
      files.push({ path: relative, data: (await fs.readFile(full)).toString('base64') });
    }
  }
  return files;
}

export async function createSessionId(authDir) {
  const files = await walk(authDir);
  if (!files.some((file) => file.path === 'creds.json')) {
    throw new Error('WhatsApp credentials are not ready yet. Wait a moment and try again.');
  }
  const payload = Buffer.from(JSON.stringify({ app: 'BADBOY-XMD', version: 1, files }));
  const compressed = await gzip(payload);
  return 'BADBOY-XMD~' + compressed.toString('base64url');
}

export async function restoreSessionId(sessionId, authDir) {
  const value = String(sessionId || '').trim();
  if (!value.startsWith('BADBOY-XMD~')) throw new Error('SESSION_ID format is not recognized.');
  const compressed = Buffer.from(value.slice('BADBOY-XMD~'.length), 'base64url');
  const parsed = JSON.parse((await gunzip(compressed)).toString('utf8'));
  if (parsed.app !== 'BADBOY-XMD' || parsed.version !== 1 || !Array.isArray(parsed.files)) {
    throw new Error('SESSION_ID payload is invalid.');
  }
  await fs.mkdir(authDir, { recursive: true });
  for (const file of parsed.files) {
    if (typeof file.path !== 'string' || file.path.includes('..') || path.isAbsolute(file.path)) {
      throw new Error('SESSION_ID contains an invalid file path.');
    }
    const target = path.join(authDir, file.path);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, Buffer.from(file.data, 'base64'));
  }
}