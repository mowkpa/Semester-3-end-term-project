import { createRemoteJWKSet, jwtVerify } from 'jose';
import * as generation from '../server/generation.js';

const keys = createRemoteJWKSet(new URL(
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'
));

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).end();
  const token = req.headers.authorization?.match(/^Bearer ([^ ]+)$/)?.[1];
  if (!token) return res.status(401).end();
  const project = process.env.FIREBASE_PROJECT_ID;
  if (!project || !process.env.GEMINI_API_KEY || !process.env.GEMINI_MODEL) {
    return res.status(503).end();
  }
  try {
    const { payload } = await jwtVerify(token, keys, {
      algorithms: ['RS256'],
      issuer: 'https://securetoken.google.com/' + project,
      audience: project,
      requiredClaims: ['sub', 'iat', 'exp', 'auth_time'],
    });
    const now = Date.now() / 1000;
    if (!payload.sub || payload.sub.length > 128 || payload.iat > now ||
        typeof payload.auth_time !== 'number' || payload.auth_time > now) {
      return res.status(401).end();
    }
  } catch {
    return res.status(401).end();
  }
  const { operation, args } = req.body ?? {};
  if (typeof operation !== 'string' || !Object.hasOwn(generation, operation) || !Array.isArray(args) ||
      args.length > 3 || JSON.stringify(args).length > 32000) {
    return res.status(400).end();
  }
  const count = operation === 'generateQuizFromText' ? args[2] :
    operation === 'generateFlashcardsFromText' ? args[1] : undefined;
  if (count !== undefined && (!Number.isInteger(count) || count < 1 || count > 50)) {
    return res.status(400).end();
  }
  try {
    const result = await generation[operation](...args);
    return res.status(200).json({ result });
  } catch {
    return res.status(502).end();
  }
}
