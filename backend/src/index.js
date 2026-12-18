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

app.post('/needs', async (req, res) => {
  try {
    const {
      shelterName,
      itemType,
      quantity,
      area,
      address,
      shelterId = 'demo-shelter',
    } = req.body;

    if (!ALLOWED_TYPES.has(itemType)) {
      return res.status(400).json({ error: 'itemType must be food, blanket, or jacket' });
    }
    if (!shelterName?.trim() || !area?.trim() || !address?.trim()) {
      return res.status(400).json({ error: 'shelterName, area, and address are required' });
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ error: 'quantity must be an integer >= 1' });
    }

    const { rows } = await pool.query(
      `INSERT INTO needs
        (shelter_id, shelter_name, item_type, qty_wanted, qty_remaining, area, address)
       VALUES ($1, $2, $3, $4, $4, $5, $6)
       RETURNING *`,
      [shelterId, shelterName.trim(), itemType, quantity, area.trim(), address.trim()]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('POST /needs error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/needs', async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, shelter_id, shelter_name, item_type, qty_wanted, qty_remaining, area, version, status, created_at
       FROM needs
       WHERE status = 'OPEN' AND qty_remaining > 0
       ORDER BY created_at DESC`
    );
    res.json({ needs: rows });
  } catch (err) {
    console.error('GET /needs error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/claims', async (req, res) => {
  const {
    requestId,
    listingId,
    needId,
    quantity,
    volunteerId = 'demo-volunteer',
  } = req.body;

  if (!requestId || !listingId || !needId) {
    return res.status(400).json({ error: 'requestId, listingId, and needId are required' });
  }
  if (!Number.isInteger(quantity) || quantity < 1) {
    return res.status(400).json({ error: 'quantity must be an integer >= 1' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Lock the listing row
    const listingRes = await client.query(
      `SELECT * FROM listings WHERE id = $1 FOR UPDATE`,
      [listingId]
    );
    const listing = listingRes.rows[0];
    if (!listing) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Listing not found' });
    }
    if (listing.status !== 'OPEN' || new Date(listing.expires_at).getTime() <= Date.now()) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'Listing is closed or expired' });
    }
    if (listing.qty_available < quantity) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: `Only ${listing.qty_available} available in listing` });
    }

    // 2. Lock the shelter need row
    const needRes = await client.query(
      `SELECT * FROM needs WHERE id = $1 FOR UPDATE`,
      [needId]
    );
    const need = needRes.rows[0];
    if (!need) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Need not found' });
    }
    if (need.status !== 'OPEN') {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'Shelter need is already closed' });
    }
    if (need.item_type !== listing.item_type) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Listing and need item types do not match' });
    }
    if (need.qty_remaining < quantity) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: `Shelter only needs ${need.qty_remaining} more` });
    }

    // 3. Decrement both inventories (and auto-close if they hit 0)
    await client.query(
      `UPDATE listings
       SET qty_available = qty_available - $1,
           status = CASE WHEN qty_available - $1 = 0 THEN 'CLAIMED' ELSE 'OPEN' END
       WHERE id = $2`,
      [quantity, listingId]
    );

    await client.query(
      `UPDATE needs
       SET qty_remaining = qty_remaining - $1,
           status = CASE WHEN qty_remaining - $1 = 0 THEN 'CLOSED' ELSE 'OPEN' END
       WHERE id = $2`,
      [quantity, needId]
    );

    // 4. Record the claim (requestId enforces idempotency)
    const claimRes = await client.query(
      `INSERT INTO claims (id, listing_id, need_id, volunteer_id, quantity)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [requestId, listingId, needId, volunteerId, quantity]
    );

    await client.query('COMMIT');

    // Return the claim + pickup/dropoff addresses ONLY to the assigned volunteer
    res.status(201).json({
      claim: claimRes.rows[0],
      pickupAddress: listing.address,
      dropoffAddress: need.address,
    });
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Duplicate requestId (already claimed)' });
    }
    console.error('POST /claims error:', err);
    res.status(500).json({ error: 'Internal server error' });
  } finally {
    client.release();
  }
});

app.get('/claims', async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT c.*, l.title AS listing_title, l.item_type, l.address AS pickup_address,
              n.shelter_name, n.address AS dropoff_address
       FROM claims c
       JOIN listings l ON c.listing_id = l.id
       JOIN needs n ON c.need_id = n.id
       ORDER BY c.created_at DESC`
    );
    res.json({ claims: rows });
  } catch (err) {
    console.error('GET /claims error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`WinterRelay API running on http://localhost:${PORT}`);
});
