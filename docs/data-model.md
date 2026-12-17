# WinterRelay — DynamoDB Single-Table Data Model

**Table Name:** `WinterRelayTable`
**Primary Key:** `PK` (String), `SK` (String)
**Billing Mode:** `PAY_PER_REQUEST` (On-Demand)
**TTL Attribute:** `ttl` (Epoch seconds — used only for cleanup, never for claim eligibility)

---

## Entities

### 1. Listing (`LISTING#<listingId>`)
Represents surplus food, blankets, or jackets posted by a donor.
- `PK`: `LISTING#<listingId>`
- `SK`: `META`
- `entityType`: `LISTING`
- `listingId`: UUID string
- `donorId`: Cognito `sub`
- `itemType`: `food` | `blanket` | `jacket`
- `title`: string (e.g., "Veg Biryani Trays")
- `qtyTotal`: Number
- `qtyAvailable`: Number
- `area`: string (e.g., "Kothrud", "Hinjewadi")
- `address`: string (returned **only** to the donor or a volunteer with an active claim)
- `cookedAt`: ISO 8601 string (food only)
- `expiresAt`: Epoch seconds (for blankets/jackets, set far future e.g. `2099-01-01` so one claim condition covers everything)
- `safetyConfirmed`: Boolean (donor confirmation of proper storage)
- `status`: `OPEN` | `CLAIMED` | `EXPIRED` | `CLOSED`
- `createdAt`: ISO 8601 string
- **GSI1 (Open Listings):** `GSI1PK` = `LISTINGS#OPEN`, `GSI1SK` = `<expiresAt>#<listingId>`

### 2. Need (`NEED#<needId>`)
Represents an item request posted by a shelter coordinator.
- `PK`: `NEED#<needId>`
- `SK`: `META`
- `entityType`: `NEED`
- `needId`: UUID string
- `shelterId`: Cognito `sub`
- `shelterName`: string
- `itemType`: `food` | `blanket` | `jacket`
- `qtyWanted`: Number
- `qtyRemaining`: Number (unclaimed portion of the need)
- `area`: string
- `address`: string (returned **only** to the shelter or a volunteer with an active claim)
- `version`: Number (incremented on updates)
- `status`: `OPEN` | `CLOSED`
- `createdAt`: ISO 8601 string
- **GSI1 (Open Needs):** `GSI1PK` = `NEEDS#OPEN#<itemType>`, `GSI1SK` = `<area>#<needId>`

### 3. Claim (`CLAIM#<requestId>`)
Created via `TransactWriteItems` when a volunteer claims stock for a need. Using the client-generated `requestId` as `claimId` guarantees idempotency.
- `PK`: `CLAIM#<requestId>`
- `SK`: `META`
- `entityType`: `CLAIM`
- `claimId`: string (client `requestId` UUID)
- `listingId`: string
- `needId`: string
- `volunteerId`: Cognito `sub`
- `donorId`: string
- `shelterId`: string
- `itemType`: `food` | `blanket` | `jacket`
- `quantity`: Number
- `status`: `claimed` | `picked_up` | `delivered` | `cancelled` | `redirect_needed`
- `createdAt`: ISO 8601 string
- `updatedAt`: ISO 8601 string
- **GSI2 (Claims by Need):** `GSI2PK` = `NEED#<needId>`, `GSI2SK` = `CLAIM#<createdAt>#<claimId>`
- **GSI3 (Claims by Volunteer):** `GSI3PK` = `VOLUNTEER#<volunteerId>`, `GSI3SK` = `CLAIM#<createdAt>#<claimId>`

---

## Global Secondary Indexes (GSIs)

| Index | Partition Key | Sort Key | Access Pattern |
| :--- | :--- | :--- | :--- |
| **GSI1** | `GSI1PK` (S) | `GSI1SK` (S) | Fetch all open listings sorted by earliest expiry (`LISTINGS#OPEN`) & find open needs by item/area (`NEEDS#OPEN#<itemType>`). |
| **GSI2** | `GSI2PK` (S) | `GSI2SK` (S) | Fetch all claims for a specific shelter need (newest first for redirect flagging). |
| **GSI3** | `GSI3PK` (S) | `GSI3SK` (S) | Fetch all claims assigned to a specific volunteer. |

---

## Atomic Claim Transaction (`POST /claims`)
Single `TransactWriteItems` call:
1. **Update Listing:** `SET qtyAvailable = qtyAvailable - :q`
   - Condition: `qtyAvailable >= :q AND expiresAt > :now AND #status = :open`
2. **Update Need:** `SET qtyRemaining = qtyRemaining - :q`
   - Condition: `qtyRemaining >= :q AND #status = :open`
3. **Put Claim:** `attribute_not_exists(PK)` (prevents duplicate retries)

Any condition failure or conflict returns **HTTP 409 Conflict**.
