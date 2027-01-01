const crypto = require('node:crypto');
const { sql, ensureSchema } = require('./db');

const COOKIE = 'lu365_session';
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;
const hashToken = token => crypto.createHash('sha256').update(token).digest('hex');
function passwordHash(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: salt + ':' + hash };
}
function verifyPassword(password, stored) {
  const [salt, expected] = String(stored).split(':');
  if (!salt || !expected) return false;
  const actual = crypto.scryptSync(password, salt, 64);
  const target = Buffer.from(expected, 'hex');
  return target.length === actual.length && crypto.timingSafeEqual(actual, target);
}
function send(res, status, body) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.status(status).json(body);
}
function readCookie(req) {
  const raw = req.headers.cookie || '';
  const item = raw.split(';').map(x => x.trim()).find(x => x.startsWith(COOKIE + '='));
  return item ? decodeURIComponent(item.slice(COOKIE.length + 1)) : '';
}
function setCookie(res, token, maxAge = SESSION_MS / 1000) {
  res.setHeader('Set-Cookie', COOKIE + '=' + encodeURIComponent(token) + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=' + maxAge);
}
function clearCookie(res) {
  setCookie(res, '', 0);
}
async function createSession(res, userId) {
  const token = crypto.randomBytes(32).toString('base64url');
  const expires = new Date(Date.now() + SESSION_MS);
  await sql`INSERT INTO levelup_sessions (token_hash,user_id,expires_at) VALUES (${hashToken(token)},${userId},${expires})`;
  setCookie(res, token);
}
async function currentUser(req) {
  await ensureSchema();
  const token = readCookie(req);
  if (!token) return null;
  const rows = await sql`SELECT u.id,u.email,u.display_name FROM levelup_sessions s JOIN levelup_users u ON u.id=s.user_id WHERE s.token_hash=${hashToken(token)} AND s.expires_at > NOW() LIMIT 1`;
  return rows[0] || null;
}
module.exports = { COOKIE, sql, ensureSchema, passwordHash, verifyPassword, send, clearCookie, createSession, currentUser };
