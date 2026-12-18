import { useCallback, useEffect, useState } from 'react';
import VolunteerBoard from './components/VolunteerBoard.jsx';
import DonorPortal from './components/DonorPortal.jsx';
import ShelterPortal from './components/ShelterPortal.jsx';
import Snowfall from './components/Snowfall.jsx';
import './App.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const VIEWS = [
  { id: 'volunteer', label: 'Volunteer Board' },
  { id: 'donor', label: 'Donor Portal' },
  { id: 'shelter', label: 'Shelter Portal' },
];

async function requestJson(url, options) {
  const res = await fetch(url, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export default function App() {
  const [activeView, setActiveView] = useState('volunteer');
  const [listings, setListings] = useState([]);
  const [needs, setNeeds] = useState([]);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBoardData = useCallback(async () => {
    const [listingsData, needsData, claimsData] = await Promise.all([
      requestJson(`${API_URL}/listings`),
      requestJson(`${API_URL}/needs`),
      requestJson(`${API_URL}/claims`),
    ]);
    return {
      listings: listingsData.listings || [],
      needs: needsData.needs || [],
      claims: claimsData.claims || [],
    };
  }, []);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchBoardData();
      setListings(data.listings);
      setNeeds(data.needs);
      setClaims(data.claims);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [fetchBoardData]);

  useEffect(() => {
    let active = true;
    fetchBoardData()
      .then((data) => {
        if (!active) return;
        setListings(data.listings);
        setNeeds(data.needs);
        setClaims(data.claims);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchBoardData]);

  async function handleCreateClaim(payload) {
    const result = await requestJson(`${API_URL}/claims`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    await refreshAll();
    return result;
  }

  async function handleUpdateClaimStatus(claimId, status) {
    try {
      const result = await requestJson(`${API_URL}/claims/${claimId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      await refreshAll();
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }

  async function handleCreateListing(payload) {
    const result = await requestJson(`${API_URL}/listings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    await refreshAll();
    return result;
  }

  async function handleCreateNeed(payload) {
    const result = await requestJson(`${API_URL}/needs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    await refreshAll();
    return result;
  }

  async function handleCloseNeed(needId) {
    const result = await requestJson(`${API_URL}/needs/${needId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'CLOSED' }),
    });
    await refreshAll();
    return result;
  }

  return (
    <div className="app-shell">
      <Snowfall />
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="12" y1="2" x2="12" y2="22" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
                <line x1="19.07" y1="4.93" x2="4.93" y2="19.07" />
              </svg>
            </div>
            <div>
              <div className="brand-title">WinterRelay</div>
              <div className="brand-subtitle">Cold-Weather Relief Dispatch</div>
            </div>
          </div>

          <nav className="nav-tabs" aria-label="Primary navigation">
            {VIEWS.map((view) => (
              <button
                key={view.id}
                type="button"
                className={`nav-tab ${activeView === view.id ? 'is-active' : ''}`}
                aria-current={activeView === view.id ? 'page' : undefined}
                onClick={() => setActiveView(view.id)}
              >
                {view.label}
              </button>
            ))}
          </nav>

          <div className="topbar-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={refreshAll}
              disabled={loading}
            >
              {loading ? 'Syncing...' : 'Refresh'}
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        {error && (
          <div className="alert alert-error" role="alert">
            <span>{error}</span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setError('')}
            >
              Dismiss
            </button>
          </div>
        )}

        {activeView === 'volunteer' && (
          <VolunteerBoard
            listings={listings}
            needs={needs}
            claims={claims}
            loading={loading}
            onCreateClaim={handleCreateClaim}
            onUpdateClaimStatus={handleUpdateClaimStatus}
          />
        )}

        {activeView === 'donor' && (
          <DonorPortal onCreateListing={handleCreateListing} />
        )}

        {activeView === 'shelter' && (
          <ShelterPortal
            needs={needs}
            loading={loading}
            onCreateNeed={handleCreateNeed}
            onCloseNeed={handleCloseNeed}
          />
        )}
      </main>
    </div>
  );
}
