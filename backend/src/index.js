import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { pool } from './db.js';

const app = express();
app.use(cors());
app.use(express.json());

const ALLOWED_TYPES = new Set(['food', 'blanket', 'jacket']);
const FAR_FUTURE_ISO = '2099-01-01T00:00:00.000Z';

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.post('/listings', async (req, res) => {
  try {
    const {
      itemType,
      title,
      quantity,
      area,
      address,
      cookedAt,
      expiresAt,
      safetyConfirmed,
      donorId = 'demo-donor',
    } = req.body;

    if (!ALLOWED_TYPES.has(itemType)) {
      return res.status(400).json({ error: 'itemType must be food, blanket, or jacket' });
    }
    if (!title?.trim() || !area?.trim() || !address?.trim()) {
      return res.status(400).json({ error: 'title, area, and address are required' });
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ error: 'quantity must be an integer >= 1' });
    }
    if (safetyConfirmed !== true) {
      return res.status(400).json({ error: 'safetyConfirmed must be true' });
    }

    let finalCookedAt = null;
    let finalExpiresAt = FAR_FUTURE_ISO;

    if (itemType === 'food') {
      if (!cookedAt || !expiresAt) {
        return res.status(400).json({ error: 'Food listings require cookedAt and expiresAt' });
      }
      if (new Date(expiresAt).getTime() <= Date.now()) {
        return res.status(400).json({ error: 'expiresAt must be in the future' });
      }
      finalCookedAt = cookedAt;
      finalExpiresAt = expiresAt;
    }

    const { rows } = await pool.query(
      `INSERT INTO listings
        (donor_id, item_type, title, qty_total, qty_available, area, address, cooked_at, expires_at, safety_confirmed)
       VALUES ($1, $2, $3, $4, $4, $5, $6, $7, $8, true)
       RETURNING *`,
      [donorId, itemType, title.trim(), quantity, area.trim(), address.trim(), finalCookedAt, finalExpiresAt]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('POST /listings error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/listings', async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, donor_id, item_type, title, qty_total, qty_available, area, cooked_at, expires_at, status, created_at
       FROM listings
       WHERE status = 'OPEN' AND qty_available > 0 AND expires_at > NOW()
       ORDER BY expires_at ASC`
    );
    res.json({ listings: rows });
  } catch (err) {
    console.error('GET /listings error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`WinterRelay API running on http://localhost:${PORT}`);
});
