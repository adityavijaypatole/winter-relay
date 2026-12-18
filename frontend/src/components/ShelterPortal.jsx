import { useId, useState } from 'react';
import { motion } from 'motion/react';

export default function ShelterPortal({
  needs,
  loading,
  currentUser,
  onSwitchDemoRole,
  onCreateNeed,
  onCloseNeed,
}) {
  const canManage = !currentUser || currentUser.role === 'shelter';
  const [shelterName, setShelterName] = useState('');
  const [itemType, setItemType] = useState('food');
  const [quantity, setQuantity] = useState('10');
  const [area, setArea] = useState('');
  const [address, setAddress] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [closingId, setClosingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const shelterNameId = useId();
  const typeId = useId();
  const qtyId = useId();
  const areaId = useId();
  const addressId = useId();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    const parsedQty = Number(quantity);
    if (!Number.isInteger(parsedQty) || parsedQty < 1) {
      setError('Quantity must be an integer >= 1.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await onCreateNeed({
        shelterName: shelterName.trim(),
        itemType,
        quantity: parsedQty,
        area: area.trim(),
        address: address.trim(),
      });
      setSuccess(
        `Posted need for ${created.shelter_name}: ${created.qty_remaining} ${created.item_type}.`
      );
      setShelterName('');
      setQuantity('10');
      setArea('');
      setAddress('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCloseNeed(need) {
    setError('');
    setSuccess('');
    setClosingId(need.id);
    try {
      const result = await onCloseNeed(need.id);
      const redirectedCount = result.redirectedClaims?.length || 0;
      setSuccess(
        redirectedCount > 0
          ? `Closed need for ${need.shelter_name}. ${redirectedCount} active volunteer ${redirectedCount === 1 ? 'claim was' : 'claims were'} flagged for redirect.`
          : `Closed need for ${need.shelter_name}.`
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setClosingId(null);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Shelter Portal</h1>
          <p className="page-subtitle">
            Broadcast urgent shelter needs or close fulfilled needs mid-route to alert volunteers immediately.
          </p>
        </div>
      </div>

      {!canManage && (
        <div className="alert role-notice" role="status">
          <span>
            Signed in as <strong>{currentUser.role}</strong>. Posting or closing shelter needs requires a Shelter account.
          </span>
          {onSwitchDemoRole && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onSwitchDemoRole('shelter')}
            >
              Switch to Demo Shelter
            </button>
          )}
        </div>
      )}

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

      <div className="portal-grid">
        <section className="card" aria-labelledby="post-need-heading">
          <h2 id="post-need-heading" style={{ marginBottom: '1rem', fontSize: '1.15rem' }}>
            Post a Shelter Need
          </h2>

          <form className="form-stack" onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor={shelterNameId}>Shelter Name</label>
              <input
                id={shelterNameId}
                type="text"
                placeholder="e.g. Deccan Night Shelter"
                value={shelterName}
                onChange={(e) => setShelterName(e.target.value)}
                required
              />
            </div>

            <div className="form-row-2">
              <div className="field">
                <label htmlFor={typeId}>Item Type</label>
                <select
                  id={typeId}
                  value={itemType}
                  onChange={(e) => setItemType(e.target.value)}
                >
                  <option value="food">Food</option>
                  <option value="blanket">Blanket</option>
                  <option value="jacket">Jacket</option>
                </select>
              </div>

              <div className="field">
                <label htmlFor={qtyId}>Quantity Needed</label>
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
              <label htmlFor={areaId}>Area</label>
              <input
                id={areaId}
                type="text"
                placeholder="e.g. Deccan"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor={addressId}>Drop-off Address</label>
              <input
                id={addressId}
                type="text"
                placeholder="e.g. 101 JM Road, Shelter Entrance"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </div>

            <div>
              <motion.button
                type="submit"
                className="btn btn-primary"
                disabled={submitting || !canManage}
                whileHover={{ scale: submitting || !canManage ? 1 : 1.02 }}
                whileTap={{ scale: submitting || !canManage ? 1 : 0.98 }}
              >
                {submitting ? 'Posting Need...' : 'Post Shelter Need'}
              </motion.button>
            </div>
          </form>
        </section>

        <section className="section-block" aria-labelledby="open-needs-heading">
          <div className="section-title-row">
            <h2 id="open-needs-heading">Open Shelter Needs</h2>
            <span className="count-pill">{needs.length} open</span>
          </div>

          {loading && needs.length === 0 ? (
            <div className="empty-state">Loading open shelter needs...</div>
          ) : needs.length === 0 ? (
            <div className="empty-state">
              No open shelter needs right now. Use the form to broadcast a new request.
            </div>
          ) : (
            <div className="card-stack">
              {needs.map((need) => (
                <motion.article
                  key={need.id}
                  className="card listing-card"
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.16 }}
                >
                  <div className="card-top">
                    <div>
                      <h3 className="card-title">{need.shelter_name}</h3>
                      <p className="page-subtitle">{need.area}</p>
                    </div>
                    <div className="badge-row">
                      <span className={`badge badge-type-${need.item_type}`}>
                        {need.item_type}
                      </span>
                      <span className="badge badge-status-claimed">
                        v{need.version}
                      </span>
                    </div>
                  </div>

                  <div className="meta-grid">
                    <div>
                      <span className="meta-label">Remaining Needed</span>
                      <span className="meta-value">
                        {need.qty_remaining} / {need.qty_wanted} units
                      </span>
                    </div>
                    <div>
                      <span className="meta-label">Status</span>
                      <span className="meta-value">{need.status}</span>
                    </div>
                  </div>

                  <div className="card-footer">
                    <span className="page-subtitle">
                      Closing mid-route alerts active volunteers.
                    </span>
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-sm"
                      disabled={
                        closingId === need.id ||
                        !canManage ||
                        (currentUser && need.shelter_id !== currentUser.id)
                      }
                      onClick={() => handleCloseNeed(need)}
                    >
                      {closingId === need.id ? 'Closing...' : 'Close Need (Mid-Route)'}
                    </button>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
