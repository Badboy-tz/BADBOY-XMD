import 'dotenv/config';

export const config = {
  name: 'BADBOY-XMD',
  prefix: process.env.PREFIX || '.',
  owner: (process.env.OWNER_NUMBER || '').replace(/\D/g, ''),
  port: Number(process.env.PORT || 3000),
  // Optional exact website origin, e.g. https://your-pairing-site.example
  websiteOrigin: process.env.WEBSITE_ORIGIN || '',
  sessionDir: process.env.SESSION_DIR || './sessions',
  pairRequestLimit: Number(process.env.PAIR_REQUEST_LIMIT || 5)
};