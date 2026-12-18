import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';

function formatCountdown(expiresAt, now) {
  const diffMs = new Date(expiresAt).getTime() - now;
  if (Number.isNaN(diffMs) || diffMs <= 0) {
    return { label: 'Expired', urgent: false, expired: true };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n) => String(n).padStart(2, '0');
  const label =
    days > 0
      ? `${days}d ${hours}h ${pad(minutes)}m`
      : hours > 0
        ? `${hours}h ${pad(minutes)}m ${pad(seconds)}s`
        : `${minutes}m ${pad(seconds)}s`;

  return {
    label: `Expires in ${label}`,
    urgent: diffMs < 60 * 60 * 1000,
    expired: false,
  };
}

function formatClaimStatus(status) {
  return status.replace('_', ' ');
}

export default function VolunteerBoard({
  listings,
  needs,
  claims,
  loading,
  currentUser,
  onSwitchDemoRole,
  onCreateClaim,
  onUpdateClaimStatus,
}) {
  const canClaim = !currentUser || currentUser.role === 'volunteer';
  const [now, setNow] = useState(() => Date.now());
  const [selectedListing, setSelectedListing] = useState(null);
  const [selectedNeedId, setSelectedNeedId] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [claimError, setClaimError] = useState('');
  const [submittingClaim, setSubmittingClaim] = useState(false);
  const [updatingClaimId, setUpdatingClaimId] = useState(null);
  const [boardNotice, setBoardNotice] = useState('');
  const [showPastClaims, setShowPastClaims] = useState(false);

  const dialogRef = useRef(null);
  const needSelectId = useId();
  const qtyInputId = useId();

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const sortedListings = useMemo(() => {
    return [...listings].sort(
      (a, b) => new Date(a.expires_at).getTime() - new Date(b.expires_at).getTime()
    );
  }, [listings]);

  const matchingNeeds = useMemo(() => {
    if (!selectedListing) return [];
    return needs.filter(
      (need) =>
        need.status === 'OPEN' &&
        need.qty_remaining > 0 &&
        need.item_type === selectedListing.item_type
    );
  }, [needs, selectedListing]);

  const selectedNeed = useMemo(
    () => matchingNeeds.find((need) => need.id === selectedNeedId) || null,
    [matchingNeeds, selectedNeedId]
  );

  const maxClaimQty = selectedListing
    ? selectedNeed
      ? Math.min(selectedListing.qty_available, selectedNeed.qty_remaining)
      : selectedListing.qty_available
    : 1;

  const activeClaims = useMemo(
    () =>
      claims.filter((c) =>
        ['claimed', 'picked_up', 'redirect_needed'].includes(c.status)
      ),
    [claims]
  );

  const pastClaims = useMemo(
    () =>
      claims.filter((c) => ['delivered', 'cancelled'].includes(c.status)),
    [claims]
  );

  function openClaimModal(listing) {
    const firstMatch = needs.find(
      (n) => n.status === 'OPEN' && n.qty_remaining > 0 && n.item_type === listing.item_type
    );
    setSelectedListing(listing);
    setSelectedNeedId(firstMatch ? firstMatch.id : '');
    setQuantity('1');
    setClaimError('');
    if (dialogRef.current && !dialogRef.current.open) {
      dialogRef.current.showModal();
    }
  }

  function closeClaimModal() {
    if (dialogRef.current?.open) {
      dialogRef.current.close();
    }
    setSelectedListing(null);
    setSelectedNeedId('');
    setClaimError('');
  }

  async function handleClaimSubmit(e) {
    e.preventDefault();
    if (!selectedListing) return;

    if (!selectedNeedId) {
      setClaimError('Please select a matching open shelter need.');
      return;
    }

    const parsedQty = Number(quantity);
    if (!Number.isInteger(parsedQty) || parsedQty < 1 || parsedQty > maxClaimQty) {
      setClaimError(`Quantity must be an integer between 1 and ${maxClaimQty}.`);
      return;
    }

    setClaimError('');
    setSubmittingClaim(true);
    try {
      const result = await onCreateClaim({
        requestId: crypto.randomUUID(),
        listingId: selectedListing.id,
        needId: selectedNeedId,
        quantity: parsedQty,
      });
      closeClaimModal();
      setBoardNotice(
        `Claim confirmed! Pickup at ${result.pickupAddress} → Drop-off at ${result.dropoffAddress}.`
      );
    } catch (err) {
      setClaimError(err.message);
    } finally {
      setSubmittingClaim(false);
    }
  }

  async function handleStatusAction(claimId, status) {
    setUpdatingClaimId(claimId);
    setBoardNotice('');
    try {
      await onUpdateClaimStatus(claimId, status);
    } finally {
      setUpdatingClaimId(null);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Volunteer Dispatch Board</h1>
          <p className="page-subtitle">
            Claim surplus food and winter gear sorted by urgency, then track active deliveries.
          </p>
        </div>
      </div>

      {!canClaim && (
        <div className="alert role-notice" role="status">
          <span>
            Signed in as <strong>{currentUser.role}</strong>. Claiming and delivery updates require a Volunteer account.
          </span>
          {onSwitchDemoRole && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onSwitchDemoRole('volunteer')}
            >
              Switch to Demo Volunteer
            </button>
          )}
        </div>
      )}

      {boardNotice && (
        <div className="alert alert-success" role="status">
          <span>{boardNotice}</span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setBoardNotice('')}
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="board-layout">
        {/* Open Listings */}
        <section className="section-block" aria-labelledby="open-listings-heading">
          <div className="section-title-row">
            <h2 id="open-listings-heading">Open Listings</h2>
            <span className="count-pill">{sortedListings.length} available</span>
          </div>

          {loading && sortedListings.length === 0 ? (
            <div className="empty-state">Loading open listings...</div>
          ) : sortedListings.length === 0 ? (
            <div className="empty-state">
              No open listings right now. Check back soon or post one in the Donor Portal.
            </div>
          ) : (
            <div className="card-stack">
              {sortedListings.map((listing) => {
                const isFood = listing.item_type === 'food';
                const countdown = isFood
                  ? formatCountdown(listing.expires_at, now)
                  : null;
                const matchingCount = needs.filter(
                  (n) =>
                    n.status === 'OPEN' &&
                    n.qty_remaining > 0 &&
                    n.item_type === listing.item_type
                ).length;

                return (
                  <motion.article
                    key={listing.id}
                    className="card listing-card"
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.16 }}
                  >
                    <div className="card-top">
                      <div>
                        <h3 className="card-title">{listing.title}</h3>
                      </div>
                      <div className="badge-row">
                        <span className={`badge badge-type-${listing.item_type}`}>
                          {listing.item_type}
                        </span>
                        {isFood ? (
                          <span
                            className={`badge badge-countdown ${
                              countdown.expired
                                ? 'is-expired'
                                : countdown.urgent
                                  ? 'is-urgent'
                                  : ''
                            }`}
                          >
                            {countdown.label}
                          </span>
                        ) : (
                          <span className="badge badge-nonperishable">
                            Non-perishable
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="meta-grid">
                      <div>
                        <span className="meta-label">Area</span>
                        <span className="meta-value">{listing.area}</span>
                      </div>
                      <div>
                        <span className="meta-label">Available</span>
                        <span className="meta-value">
                          {listing.qty_available} / {listing.qty_total} units
                        </span>
                      </div>
                      {isFood && listing.cooked_at && (
                        <div>
                          <span className="meta-label">Cooked At</span>
                          <span className="meta-value">
                            {new Date(listing.cooked_at).toLocaleString()}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="card-footer">
                      <span className="page-subtitle">
                        {matchingCount > 0
                          ? `${matchingCount} matching shelter ${matchingCount === 1 ? 'need' : 'needs'}`
                          : `No open ${listing.item_type} shelter needs`}
                      </span>
                      <motion.button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={Boolean(countdown?.expired) || !canClaim}
                        whileHover={{ scale: countdown?.expired || !canClaim ? 1 : 1.03 }}
                        whileTap={{ scale: countdown?.expired || !canClaim ? 1 : 0.97 }}
                        onClick={() => openClaimModal(listing)}
                      >
                        Claim
                      </motion.button>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </section>

        {/* My Active Claims */}
        <section className="section-block" aria-labelledby="active-claims-heading">
          <div className="section-title-row">
            <h2 id="active-claims-heading">My Active Claims</h2>
            <span className="count-pill">{activeClaims.length} active</span>
          </div>

          {activeClaims.length === 0 ? (
            <div className="empty-state">
              No active claims yet. Claim an open listing to unlock pickup and shelter drop-off addresses.
            </div>
          ) : (
            <div className="card-stack">
              {activeClaims.map((claim) => {
                const isBusy = updatingClaimId === claim.id;
                const isRedirectNeeded = claim.status === 'redirect_needed';

                return (
                  <article key={claim.id} className="card listing-card">
                    <div className="card-top">
                      <div>
                        <h3 className="card-title">{claim.listing_title}</h3>
                        <p className="page-subtitle">
                          To {claim.shelter_name} &bull; {claim.quantity} {claim.item_type}
                        </p>
                      </div>
                      <span className={`badge badge-status-${claim.status}`}>
                        {formatClaimStatus(claim.status)}
                      </span>
                    </div>

                    {isRedirectNeeded && (
                      <div className="alert alert-warning" role="alert">
                        Warning: Shelter closed or fulfilled this need mid-route. Redirect needed — do not drop off at the original shelter.
                      </div>
                    )}

                    <div className="address-box">
                      <div className="address-line">
                        <span className="address-key">Pickup:</span>
                        <span>{claim.pickup_address}</span>
                      </div>
                      <div className="address-line">
                        <span className="address-key">Drop-off:</span>
                        <span>{claim.dropoff_address}</span>
                      </div>
                    </div>

                    <div className="action-row">
                      {canClaim && claim.status === 'claimed' && (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={isBusy}
                          onClick={() => handleStatusAction(claim.id, 'picked_up')}
                        >
                          Mark Picked Up
                        </button>
                      )}
                      {canClaim && (
                        <button
                          type="button"
                          className="btn btn-success btn-sm"
                          disabled={isBusy}
                          onClick={() => handleStatusAction(claim.id, 'delivered')}
                        >
                          Mark Delivered
                        </button>
                      )}
                      {canClaim && (claim.status === 'claimed' || claim.status === 'picked_up') && (
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          disabled={isBusy}
                          onClick={() => handleStatusAction(claim.id, 'cancelled')}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {pastClaims.length > 0 && (
            <div className="history-toggle">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowPastClaims((prev) => !prev)}
              >
                {showPastClaims
                  ? `Hide Past Claims (${pastClaims.length})`
                  : `Show Past Claims (${pastClaims.length})`}
              </button>

              {showPastClaims && (
                <div className="card-stack" style={{ marginTop: '0.75rem' }}>
                  {pastClaims.map((claim) => (
                    <article key={claim.id} className="card listing-card">
                      <div className="card-top">
                        <div>
                          <h3 className="card-title">{claim.listing_title}</h3>
                          <p className="page-subtitle">
                            {claim.shelter_name} &bull; {claim.quantity} {claim.item_type}
                          </p>
                        </div>
                        <span className={`badge badge-status-${claim.status}`}>
                          {formatClaimStatus(claim.status)}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Claim Modal */}
      <dialog
        ref={dialogRef}
        className="modal"
        aria-labelledby="claim-modal-title"
        onCancel={(e) => {
          e.preventDefault();
          closeClaimModal();
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) {
            closeClaimModal();
          }
        }}
      >
        {selectedListing && (
          <>
            <div className="modal-header">
              <h2 id="claim-modal-title">Claim Listing</h2>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={closeClaimModal}
                aria-label="Close modal"
              >
                Close
              </button>
            </div>

            <div className="modal-body">
              <div className="modal-summary">
                <strong>{selectedListing.title}</strong>
                <div>
                  Type: {selectedListing.item_type} &bull; Area: {selectedListing.area} &bull; Available:{' '}
                  {selectedListing.qty_available}
                </div>
              </div>

              {claimError && (
                <div className="alert alert-error" role="alert">
                  {claimError}
                </div>
              )}

              {matchingNeeds.length === 0 ? (
                <div>
                  <p className="page-subtitle">
                    No open shelter needs currently match item type{' '}
                    <strong>{selectedListing.item_type}</strong>. Post one in the Shelter Portal first.
                  </p>
                  <div className="modal-actions">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={closeClaimModal}
                    >
                      Close
                    </button>
                  </div>
                </div>
              ) : (
                <form className="form-stack" onSubmit={handleClaimSubmit}>
                  <div className="field">
                    <label htmlFor={needSelectId}>Matching Shelter Need</label>
                    <select
                      id={needSelectId}
                      value={selectedNeedId}
                      onChange={(e) => setSelectedNeedId(e.target.value)}
                      required
                    >
                      {matchingNeeds.map((need) => (
                        <option key={need.id} value={need.id}>
                          {need.shelter_name} ({need.area}) — needs {need.qty_remaining}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field">
                    <label htmlFor={qtyInputId}>
                      Quantity to Claim (max {maxClaimQty})
                    </label>
                    <input
                      id={qtyInputId}
                      type="number"
                      min={1}
                      max={maxClaimQty}
                      step={1}
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      required
                    />
                  </div>

                  <div className="modal-actions">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={closeClaimModal}
                      disabled={submittingClaim}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={submittingClaim}
                    >
                      {submittingClaim ? 'Claiming...' : 'Confirm Claim'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}
