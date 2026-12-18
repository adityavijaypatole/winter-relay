import crypto from 'node:crypto';
import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../db.js';
import { getJwtSecret, requireAuth } from '../middleware/auth.js';

const router = express.Router();

const ALLOWED_ROLES = new Set(['volunteer', 'donor', 'shelter']);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BCRYPT_ROUNDS = 10;
const MIN_PASSWORD_CHARS = 8;
const MAX_PASSWORD_BYTES = 72;

// Precomputed valid bcrypt hash (cost 10) for constant-time comparison when an email does not exist.
const DUMMY_PASSWORD_HASH = bcrypt.hashSync(crypto.randomBytes(24).toString('base64url'), BCRYPT_ROUNDS);

function toSafeUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    organization: row.organization ?? null,
    is_demo: Boolean(row.is_demo),
    created_at: row.created_at,
  };
}

function issueToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      is_demo: Boolean(user.is_demo),
    },
    getJwtSecret(),
    { algorithm: 'HS256', expiresIn: '24h' }
  );
}

router.post('/signup', async (req, res) => {
  try {
    const body = req.body || {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const role = typeof body.role === 'string' ? body.role.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const organization =
      typeof body.organization === 'string' && body.organization.trim()
        ? body.organization.trim()
        : null;

    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }
    if (!email || !EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'A valid email address is required' });
    }
    if (!ALLOWED_ROLES.has(role)) {
      return res.status(400).json({ error: 'role must be volunteer, donor, or shelter' });
    }
    if (password.length < MIN_PASSWORD_CHARS) {
      return res
        .status(400)
        .json({ error: `Password must be at least ${MIN_PASSWORD_CHARS} characters` });
    }
    if (Buffer.byteLength(password, 'utf8') > MAX_PASSWORD_BYTES) {
      return res
        .status(400)
        .json({ error: `Password must not exceed ${MAX_PASSWORD_BYTES} UTF-8 bytes` });
    }

    const id = crypto.randomUUID();
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

    const { rows } = await pool.query(
      `INSERT INTO users (id, name, email, password_hash, role, organization, is_demo)
       VALUES ($1, $2, $3, $4, $5, $6, false)
       RETURNING id, name, email, role, organization, is_demo, created_at`,
      [id, name, email, passwordHash, role, organization]
    );

    const user = toSafeUser(rows[0]);
    const token = issueToken(user);
    return res.status(201).json({ token, user });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }
    console.error('POST /auth/signup error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const body = req.body || {};
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const { rows } = await pool.query(
      `SELECT id, name, email, password_hash, role, organization, is_demo, created_at
       FROM users
       WHERE LOWER(email) = $1
       LIMIT 1`,
      [email]
    );

    const record = rows[0];
    const hashToCompare = record ? record.password_hash : DUMMY_PASSWORD_HASH;
    const isMatch = await bcrypt.compare(password, hashToCompare);

    if (!record || !isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = toSafeUser(record);
    const token = issueToken(user);
    return res.json({ token, user });
  } catch (err) {
    console.error('POST /auth/login error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/demo', async (req, res) => {
  try {
    const body = req.body || {};
    const role = typeof body.role === 'string' ? body.role.trim().toLowerCase() : '';

    if (!ALLOWED_ROLES.has(role)) {
      return res.status(400).json({ error: 'role must be volunteer, donor, or shelter' });
    }

    const { rows } = await pool.query(
      `SELECT id, name, email, role, organization, is_demo, created_at
       FROM users
       WHERE role = $1 AND is_demo = true
       ORDER BY created_at ASC
       LIMIT 1`,
      [role]
    );

    if (!rows[0]) {
      return res.status(404).json({
        error: `Demo account for role '${role}' has not been seeded yet.`,
      });
    }

    const user = toSafeUser(rows[0]);
    const token = issueToken(user);
    return res.json({ token, user });
  } catch (err) {
    console.error('POST /auth/demo error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, name, email, role, organization, is_demo, created_at
       FROM users
       WHERE id = $1
       LIMIT 1`,
      [req.user.id]
    );

    if (!rows[0]) {
      return res.status(401).json({ error: 'User account not found' });
    }

    return res.json({ user: toSafeUser(rows[0]) });
  } catch (err) {
    console.error('GET /auth/me error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
