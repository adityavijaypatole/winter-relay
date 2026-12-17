CREATE TABLE IF NOT EXISTS listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  donor_id TEXT NOT NULL,
  item_type TEXT NOT NULL CHECK (item_type IN ('food', 'blanket', 'jacket')),
  title TEXT NOT NULL,
  qty_total INT NOT NULL CHECK (qty_total > 0),
  qty_available INT NOT NULL CHECK (qty_available >= 0),
  area TEXT NOT NULL,
  address TEXT NOT NULL,
  cooked_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ NOT NULL,
  safety_confirmed BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'CLAIMED', 'EXPIRED', 'CLOSED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS needs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shelter_id TEXT NOT NULL,
  shelter_name TEXT NOT NULL,
  item_type TEXT NOT NULL CHECK (item_type IN ('food', 'blanket', 'jacket')),
  qty_wanted INT NOT NULL CHECK (qty_wanted > 0),
  qty_remaining INT NOT NULL CHECK (qty_remaining >= 0),
  area TEXT NOT NULL,
  address TEXT NOT NULL,
  version INT NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'CLOSED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS claims (
  id UUID PRIMARY KEY,
  listing_id UUID NOT NULL REFERENCES listings(id),
  need_id UUID NOT NULL REFERENCES needs(id),
  volunteer_id TEXT NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  status TEXT NOT NULL DEFAULT 'claimed' CHECK (status IN ('claimed', 'picked_up', 'delivered', 'cancelled', 'redirect_needed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_listings_open ON listings (status, expires_at);
CREATE INDEX IF NOT EXISTS idx_needs_open ON needs (status, item_type, area);
CREATE INDEX IF NOT EXISTS idx_claims_need ON claims (need_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_claims_volunteer ON claims (volunteer_id, created_at DESC);
