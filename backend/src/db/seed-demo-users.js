import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import 'dotenv/config';
import { pool } from '../db.js';

const BCRYPT_ROUNDS = 10;

const DEMO_USERS = [
  {
    id: 'demo-volunteer',
    name: 'Maya Patel (Demo Volunteer)',
    email: 'volunteer@winterrelay.demo',
    role: 'volunteer',
    organization: 'WinterRelay Street Team',
  },
  {
    id: 'demo-donor',
    name: 'Hearth & Ladle (Demo Donor)',
    email: 'donor@winterrelay.demo',
    role: 'donor',
    organization: 'Hearth & Ladle Kitchen',
  },
  {
    id: 'demo-shelter',
    name: 'Deccan Night Shelter (Demo)',
    email: 'shelter@winterrelay.demo',
    role: 'shelter',
    organization: 'Deccan Night Shelter',
  },
];

async function seedDemoUsers() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL environment variable is required to seed demo users.');
  }

  try {
    for (const user of DEMO_USERS) {
      // Demo accounts sign in via POST /auth/demo (no shared hardcoded password).
      const randomPassword = crypto.randomBytes(32).toString('base64url');
      const passwordHash = await bcrypt.hash(randomPassword, BCRYPT_ROUNDS);

      await pool.query(
        `INSERT INTO users (id, name, email, password_hash, role, organization, is_demo)
         VALUES ($1, $2, LOWER($3), $4, $5, $6, true)
         ON CONFLICT (id) DO UPDATE SET
           name = EXCLUDED.name,
           email = EXCLUDED.email,
           password_hash = EXCLUDED.password_hash,
           role = EXCLUDED.role,
           organization = EXCLUDED.organization,
           is_demo = true`,
        [user.id, user.name, user.email, passwordHash, user.role, user.organization]
      );

      console.log(`Seeded demo ${user.role}: ${user.id} (${user.email})`);
    }
    console.log('Demo users seeded successfully.');
  } finally {
    await pool.end();
  }
}

seedDemoUsers().catch((err) => {
  console.error('Failed to seed demo users:', err);
  process.exit(1);
});
