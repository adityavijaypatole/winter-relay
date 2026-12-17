# WinterRelay — PostgreSQL Data Model

## Tables

### 1. `listings`
- `id` (UUID, PK, default `gen_random_uuid()`)
- `donor_id` (TEXT, NOT NULL)
- `item_type` (TEXT, CHECK IN `'food'`, `'blanket'`, `'jacket'`)
- `title` (TEXT, NOT NULL)
- `qty_total` (INT, CHECK > 0)
- `qty_available` (INT, CHECK >= 0)
- `area` (TEXT, NOT NULL)
- `address` (TEXT, NOT NULL — returned only to donor or assigned volunteer)
- `cooked_at` (TIMESTAMPTZ, nullable for blankets/jackets)
- `expires_at` (TIMESTAMPTZ, NOT NULL — far future e.g. `2099-01-01` for non-food)
- `safety_confirmed` (BOOLEAN, NOT NULL DEFAULT false)
- `status` (TEXT, DEFAULT `'OPEN'`)
- `created_at` (TIMESTAMPTZ, DEFAULT NOW())

### 2. `needs`
- `id` (UUID, PK, default `gen_random_uuid()`)
- `shelter_id` (TEXT, NOT NULL)
- `shelter_name` (TEXT, NOT NULL)
- `item_type` (TEXT, CHECK IN `'food'`, `'blanket'`, `'jacket'`)
- `qty_wanted` (INT, CHECK > 0)
- `qty_remaining` (INT, CHECK >= 0)
- `area` (TEXT, NOT NULL)
- `address` (TEXT, NOT NULL)
- `version` (INT, DEFAULT 1)
- `status` (TEXT, DEFAULT `'OPEN'`)
- `created_at` (TIMESTAMPTZ, DEFAULT NOW())

### 3. `claims`
- `id` (UUID, PK — client-generated `request_id` for idempotency)
- `listing_id` (UUID, FK -> `listings(id)`)
- `need_id` (UUID, FK -> `needs(id)`)
- `volunteer_id` (TEXT, NOT NULL)
- `quantity` (INT, CHECK > 0)
- `status` (TEXT, CHECK IN `'claimed'`, `'picked_up'`, `'delivered'`, `'cancelled'`, `'redirect_needed'`)
- `created_at` (TIMESTAMPTZ, DEFAULT NOW())
- `updated_at` (TIMESTAMPTZ, DEFAULT NOW())

## Atomic Claim Transaction (`POST /claims`)
1. `BEGIN`
2. Lock listing row: `SELECT * FROM listings WHERE id = $1 FOR UPDATE`
3. Verify `qty_available >= q`, `status = 'OPEN'`, and `expires_at > NOW()`
4. Lock need row: `SELECT * FROM needs WHERE id = $2 FOR UPDATE`
5. Verify `qty_remaining >= q` and `status = 'OPEN'`
6. `UPDATE listings SET qty_available = qty_available - $q WHERE id = $1`
7. `UPDATE needs SET qty_remaining = qty_remaining - $q WHERE id = $2`
8. `INSERT INTO claims (id, ...) VALUES ($request_id, ...)` (duplicate `id` fails PK constraint)
9. `COMMIT` (any failure triggers `ROLLBACK` and returns **HTTP 409 Conflict**)
