import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import VolunteerBoard from './components/VolunteerBoard.jsx';
import DonorPortal from './components/DonorPortal.jsx';
import ShelterPortal from './components/ShelterPortal.jsx';
import AuthPage from './components/AuthPage.jsx';
import Snowfall from './components/Snowfall.jsx';
import { RoleIcon, SnowflakeCrest } from './components/WinterArt.jsx';
import { apiRequest, clearAuth, getStoredAuth, saveAuth } from './api.js';
import './App.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const VIEWS = [
  { id: 'volunteer', role: 'volunteer', label: 'Volunteer Board' },
  { id: 'donor', role: 'donor', label: 'Donor Portal' },
  { id: 'shelter', role: 'shelter', label: 'Shelter Portal' },
];

function roleToView(role) {
  if (role === 'donor') return 'donor';
  if (role === 'shelter') return 'shelter';
  return 'volunteer';
}

export default function App() {
  const [authToken, setAuthToken] = useState(() => getStoredAuth().token);
  const [currentUser, setCurrentUser] = useState(() => getStoredAuth().user);
  const [authChecking, setAuthChecking] = useState(() => Boolean(getStoredAuth().token));
  const [switchingTab, setSwitchingTab] = useState(null);
  const switchRequestRef = useRef(0);
  const skipNextTokenFetchRef = useRef(null);

  const [activeView, setActiveView] = useState(() => {
    const storedUser = getStoredAuth().user;
    return storedUser ? roleToView(storedUser.role) : 'volunteer';
  });

  const [listings, setListings] = useState([]);
  const [needs, setNeeds] = useState([]);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const handleUnauthorized = useCallback(() => {
    clearAuth();
    setAuthToken(null);
    setCurrentUser(null);
    setClaims([]);
    setError('Your session expired. Please sign in again.');
  }, []);

  const fetchPublicData = useCallback(async () => {
    const [listingsData, needsData] = await Promise.all([
      apiRequest(`${API_URL}/listings`),
      apiRequest(`${API_URL}/needs`),
    ]);
    return {
      listings: listingsData.listings || [],
      needs: needsData.needs || [],
    };
  }, []);

  const fetchAllData = useCallback(
    async (token) => {
      const [publicData, claimsData] = await Promise.all([
        fetchPublicData(),
        token ? apiRequest(`${API_URL}/claims`, { token }) : Promise.resolve({ claims: [] }),
      ]);
      return {
        listings: publicData.listings,
        needs: publicData.needs,
        claims: claimsData.claims || [],
      };
    },
    [fetchPublicData]
  );

  const refreshAll = useCallback(
    async (overrideToken) => {
      const tokenToUse = overrideToken !== undefined ? overrideToken : authToken;
      setLoading(true);
      setError('');
      try {
        const data = await fetchAllData(tokenToUse);
        setListings(data.listings);
        setNeeds(data.needs);
        setClaims(data.claims);
      } catch (err) {
        if (err.status === 401 && tokenToUse) {
          handleUnauthorized();
        } else {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    },
    [authToken, fetchAllData, handleUnauthorized]
  );

  // Auto-validate persisted JWT on initial load
  useEffect(() => {
    const initialToken = getStoredAuth().token;
    if (!initialToken) {
      return;
    }

    let active = true;
    apiRequest(`${API_URL}/auth/me`, { token: initialToken })
      .then((data) => {
        if (!active) return;
        saveAuth(initialToken, data.user);
        setAuthToken(initialToken);
        setCurrentUser(data.user);
        setActiveView(roleToView(data.user.role));
      })
      .catch(() => {
        if (!active) return;
        clearAuth();
        setAuthToken(null);
        setCurrentUser(null);
        setClaims([]);
      })
      .finally(() => {
        if (active) setAuthChecking(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Load public listings/needs immediately (and claims when authenticated)
  useEffect(() => {
    const tokenForFetch = authChecking ? null : authToken;
    if (tokenForFetch && skipNextTokenFetchRef.current === tokenForFetch) {
      skipNextTokenFetchRef.current = null;
      return;
    }

    let active = true;
    fetchAllData(tokenForFetch)
      .then((data) => {
        if (!active) return;
        setListings(data.listings);
        setNeeds(data.needs);
        setClaims(data.claims);
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 401 && tokenForFetch) {
          handleUnauthorized();
        } else {
          setError(err.message);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authChecking, authToken, fetchAllData, handleUnauthorized]);

  function applyAuthSession(token, user) {
    saveAuth(token, user);
    setAuthToken(token);
    setCurrentUser(user);
    setActiveView(roleToView(user.role));
    setError('');
  }

  async function handleLogin(credentials) {
    const data = await apiRequest(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    applyAuthSession(data.token, data.user);
    return data.user;
  }

  async function handleSignup(payload) {
    const data = await apiRequest(`${API_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    applyAuthSession(data.token, data.user);
    return data.user;
  }

  async function handleDemoLogin(role = 'volunteer') {
    const reqId = ++switchRequestRef.current;
    const data = await apiRequest(`${API_URL}/auth/demo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role }),
    });
    if (reqId !== switchRequestRef.current) return null;
    applyAuthSession(data.token, data.user);
    return data.user;
  }

  async function handleSelectView(view) {
    if (!currentUser?.is_demo || currentUser.role === view.role) {
      setActiveView(view.id);
      return;
    }

    const reqId = ++switchRequestRef.current;
    setSwitchingTab(view.id);
    setError('');
    try {
      const data = await apiRequest(`${API_URL}/auth/demo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: view.role }),
      });
      if (reqId !== switchRequestRef.current) return;

      const boardData = await fetchAllData(data.token);
      if (reqId !== switchRequestRef.current) return;

      skipNextTokenFetchRef.current = data.token;
      saveAuth(data.token, data.user);
      setAuthToken(data.token);
      setCurrentUser(data.user);
      setListings(boardData.listings);
      setNeeds(boardData.needs);
      setClaims(boardData.claims);
      setActiveView(view.id);
    } catch (err) {
      if (reqId === switchRequestRef.current) {
        setError(err.message || `Failed to switch to ${view.label}.`);
      }
    } finally {
      if (reqId === switchRequestRef.current) {
        setSwitchingTab(null);
      }
    }
  }

  function handleSignOut() {
    switchRequestRef.current += 1;
    skipNextTokenFetchRef.current = null;
    setSwitchingTab(null);
    clearAuth();
    setAuthToken(null);
    setCurrentUser(null);
    setClaims([]);
    setError('');
  }

  async function runAuthedWrite(path, options) {
    try {
      const result = await apiRequest(`${API_URL}${path}`, {
        ...options,
        token: authToken,
      });
      await refreshAll(authToken);
      return result;
    } catch (err) {
      if (err.status === 401) {
        handleUnauthorized();
      }
      throw err;
    }
  }

  async function handleCreateClaim(payload) {
    return runAuthedWrite('/claims', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  }

  async function handleUpdateClaimStatus(claimId, status) {
    try {
      return await runAuthedWrite(`/claims/${claimId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
    } catch (err) {
      if (err.status !== 401) {
        setError(err.message);
      }
      throw err;
    }
  }

  async function handleCreateListing(payload) {
    return runAuthedWrite('/listings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  }

  async function handleCreateNeed(payload) {
    return runAuthedWrite('/needs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  }

  async function handleCloseNeed(needId) {
    return runAuthedWrite(`/needs/${needId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'CLOSED' }),
    });
  }

  const isAuthenticated = Boolean(authToken && currentUser);

  return (
    <MotionConfig reducedMotion="user">
      <div className="app-shell">
        <Snowfall />

        <AnimatePresence mode="wait">
          {authChecking ? (
            <motion.div
              key="auth-loading"
              className="auth-checking-shell"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="card auth-checking-card">
                <div className="brand-mark brand-mark-lg" aria-hidden="true">
                  <SnowflakeCrest size={26} />
                </div>
                <p>Checking your WinterRelay session...</p>
              </div>
            </motion.div>
          ) : !isAuthenticated ? (
            <motion.main
              key="auth-view"
              className="main-content auth-main"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.28 }}
            >
              {error && (
                <div className="alert alert-error auth-global-error" role="alert">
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
              <AuthPage
                publicStats={{
                  openListings: listings.length,
                  openNeeds: needs.length,
                  loading,
                }}
                onLogin={handleLogin}
                onSignup={handleSignup}
                onDemoLogin={handleDemoLogin}
              />
            </motion.main>
          ) : (
            <motion.div
              key="app-view"
              className="app-authenticated"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <header className="topbar">
                <div className="topbar-inner">
                  <div className="brand">
                    <div className="brand-mark" aria-hidden="true">
                      <SnowflakeCrest size={22} />
                    </div>
                    <div>
                      <div className="brand-title">WinterRelay</div>
                      <div className="brand-subtitle">Cold-Weather Relief Dispatch</div>
                    </div>
                  </div>

                  <nav className="nav-tabs" aria-label="Primary navigation">
                    {VIEWS.map((view) => {
                      const active = activeView === view.id;
                      const isSwitchingThis = switchingTab === view.id;
                      return (
                        <button
                          key={view.id}
                          type="button"
                          className={`nav-tab ${active ? 'is-active' : ''} ${isSwitchingThis ? 'is-switching' : ''}`}
                          aria-current={active ? 'page' : undefined}
                          aria-busy={isSwitchingThis || undefined}
                          disabled={isSwitchingThis}
                          onClick={() => handleSelectView(view)}
                        >
                          {active && (
                            <motion.span
                              layoutId="main-nav-pill"
                              className="nav-tab-pill"
                              transition={{ type: 'spring', stiffness: 430, damping: 34 }}
                            />
                          )}
                          <span className="nav-tab-label">
                            {isSwitchingThis && (
                              <span className="btn-spinner nav-tab-spinner" aria-hidden="true" />
                            )}
                            <span>{view.label}</span>
                          </span>
                        </button>
                      );
                    })}
                  </nav>

                  <div className="topbar-actions">
                    <div className="user-chip" title={currentUser.email}>
                      <span className="user-chip-icon" aria-hidden="true">
                        <RoleIcon role={currentUser.role} size={14} />
                      </span>
                      <span className="user-chip-name">{currentUser.name}</span>
                      <span className={`badge role-badge role-badge-${currentUser.role}`}>
                        {currentUser.role}
                      </span>
                      {currentUser.is_demo && (
                        <span className="badge demo-pill">Demo</span>
                      )}
                    </div>

                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => refreshAll()}
                      disabled={loading}
                    >
                      {loading ? 'Syncing...' : 'Refresh'}
                    </button>

                    <button
                      type="button"
                      className="btn btn-danger-outline btn-sm"
                      onClick={handleSignOut}
                    >
                      Sign Out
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

                <AnimatePresence mode="wait">
                  {activeView === 'volunteer' && (
                    <motion.div
                      key="portal-volunteer"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                    >
                      <VolunteerBoard
                        listings={listings}
                        needs={needs}
                        claims={claims}
                        loading={loading}
                        currentUser={currentUser}
                        onCreateClaim={handleCreateClaim}
                        onUpdateClaimStatus={handleUpdateClaimStatus}
                      />
                    </motion.div>
                  )}

                  {activeView === 'donor' && (
                    <motion.div
                      key="portal-donor"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                    >
                      <DonorPortal
                        currentUser={currentUser}
                        onCreateListing={handleCreateListing}
                      />
                    </motion.div>
                  )}

                  {activeView === 'shelter' && (
                    <motion.div
                      key="portal-shelter"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ShelterPortal
                        needs={needs}
                        loading={loading}
                        currentUser={currentUser}
                        onCreateNeed={handleCreateNeed}
                        onCloseNeed={handleCloseNeed}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </main>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
