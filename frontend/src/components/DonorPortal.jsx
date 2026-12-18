import { useId, useState } from 'react';
import { motion } from 'motion/react';

function defaultDateTimeLocal(offsetHours) {
  const date = new Date(Date.now() + offsetHours * 3600 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function DonorPortal({ currentUser, onSwitchDemoRole, onCreateListing }) {
  const canPost = !currentUser || currentUser.role === 'donor';
  const [itemType, setItemType] = useState('food');
  const [title, setTitle] = useState('');
  const [quantity, setQuantity] = useState('10');
  const [area, setArea] = useState('');
  const [address, setAddress] = useState('');
  const [cookedAt, setCookedAt] = useState(() => defaultDateTimeLocal(-1));
  const [expiresAt, setExpiresAt] = useState(() => defaultDateTimeLocal(4));
  const [safetyConfirmed, setSafetyConfirmed] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const typeId = useId();
  const titleId = useId();
  const qtyId = useId();
  const areaId = useId();
  const addressId = useId();
  const cookedAtId = useId();
  const expiresAtId = useId();
  const safetyId = useId();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    const parsedQty = Number(quantity);
    if (!Number.isInteger(parsedQty) || parsedQty < 1) {
      setError('Quantity must be an integer >= 1.');
      return;
    }

    if (!safetyConfirmed) {
      setError('Please confirm the safety check before posting.');
      return;
    }

    const payload = {
      itemType,
      title: title.trim(),
      quantity: parsedQty,
      area: area.trim(),
      address: address.trim(),
      safetyConfirmed: true,
    };

    if (itemType === 'food') {
      if (!cookedAt || !expiresAt) {
        setError('Food listings require both Cooked At and Expires At times.');
        return;
      }
      const expiresDate = new Date(expiresAt);
      if (expiresDate.getTime() <= Date.now()) {
        setError('Expires At must be in the future.');
        return;
      }
      payload.cookedAt = new Date(cookedAt).toISOString();
      payload.expiresAt = expiresDate.toISOString();
    }

    setSubmitting(true);
    try {
      const created = await onCreateListing(payload);
      setSuccess(`Posted "${created.title}" (${created.qty_available} ${created.item_type}) to the Volunteer Board.`);
      setTitle('');
      setQuantity('10');
      setArea('');
      setAddress('');
      setSafetyConfirmed(false);
      if (itemType === 'food') {
        setCookedAt(defaultDateTimeLocal(-1));
        setExpiresAt(defaultDateTimeLocal(4));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Donor Portal</h1>
          <p className="page-subtitle">
            Post surplus hot meals, blankets, or winter jackets. Exact pickup addresses stay hidden until claimed.
          </p>
        </div>
      </div>

      {!canPost && (
        <div className="alert role-notice" role="status">
          <span>
            Signed in as <strong>{currentUser.role}</strong>. Posting donations requires a Donor account.
          </span>
          {onSwitchDemoRole && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onSwitchDemoRole('donor')}
            >
              Switch to Demo Donor
            </button>
          )}
        </div>
      )}

      <div className="card" style={{ maxWidth: '640px' }}>
        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}
        {success && (
          <div className="alert alert-success" role="status">
            {success}
          </div>
        )}

        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="form-row-2">
            <div className="field">
              <label htmlFor={typeId}>Item Type</label>
              <select
                id={typeId}
                value={itemType}
                onChange={(e) => setItemType(e.target.value)}
              >
                <option value="food">Food (Perishable)</option>
                <option value="blanket">Blanket (Non-perishable)</option>
                <option value="jacket">Jacket (Non-perishable)</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor={qtyId}>Quantity</label>
              <input
                id={qtyId}
                type="number"
                min={1}
                step={1}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor={titleId}>Listing Title</label>
            <input
              id={titleId}
              type="text"
              placeholder={
                itemType === 'food'
                  ? 'e.g. Hot Lentil Soup & Rice Packs'
                  : 'e.g. Heavy Wool Winter Blankets'
              }
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor={areaId}>Neighborhood / Area</label>
              <input
                id={areaId}
                type="text"
                placeholder="e.g. Shivajinagar"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor={addressId}>Pickup Address (Private until claimed)</label>
              <input
                id={addressId}
                type="text"
                placeholder="e.g. 42 FC Road, Gate B"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </div>
          </div>

          {itemType === 'food' && (
            <div className="form-row-2">
              <div className="field">
                <label htmlFor={cookedAtId}>Cooked At</label>
                <input
                  id={cookedAtId}
                  type="datetime-local"
                  value={cookedAt}
                  onChange={(e) => setCookedAt(e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor={expiresAtId}>Expires At</label>
                <input
                  id={expiresAtId}
                  type="datetime-local"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                  required
                />
              </div>
            </div>
          )}

          <label className="checkbox-field" htmlFor={safetyId}>
            <input
              id={safetyId}
              type="checkbox"
              checked={safetyConfirmed}
              onChange={(e) => setSafetyConfirmed(e.target.checked)}
              required
            />
            <span>
              I confirm these items are clean, safely packaged, and ready for immediate winter relief dispatch.
            </span>
          </label>

          <div>
            <motion.button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || !canPost}
              whileHover={{ scale: submitting || !canPost ? 1 : 1.02 }}
              whileTap={{ scale: submitting || !canPost ? 1 : 0.98 }}
            >
              {submitting ? 'Posting Listing...' : 'Post Donation Listing'}
            </motion.button>
          </div>
        </form>
      </div>
    </div>
  );
}
