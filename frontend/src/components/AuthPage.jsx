import { useId, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AuthAccentArt, HangingLantern, RoleIcon, SnowflakeCrest, WinterCabinScene } from './WinterArt.jsx';

const ROLE_OPTIONS = [
  { id: 'volunteer', label: 'Volunteer', hint: 'Claim & deliver runs' },
  { id: 'donor', label: 'Donor', hint: 'Post surplus items' },
  { id: 'shelter', label: 'Shelter', hint: 'Manage urgent needs' },
];

const DEMO_OPTIONS = [
  { role: 'volunteer', label: 'Demo Volunteer', tone: 'primary' },
  { role: 'donor', label: 'Demo Donor', tone: 'teal' },
  { role: 'shelter', label: 'Demo Shelter', tone: 'ice' },
];

export default function AuthPage({
  publicStats,
  onLogin,
  onSignup,
  onDemoLogin,
}) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('volunteer');
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [demoLoadingRole, setDemoLoadingRole] = useState(null);

  const nameId = useId();
  const orgId = useId();
  const emailId = useId();
  const passwordId = useId();

  function triggerError(message) {
    setError(message);
    setShakeKey((k) => k + 1);
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      triggerError('Please enter your email address.');
      return;
    }

    if (mode === 'signup') {
      if (!name.trim()) {
        triggerError('Please enter your full name.');
        return;
      }
      if (password.length < 8) {
        triggerError('Password must be at least 8 characters long.');
        return;
      }
      if (new TextEncoder().encode(password).length > 72) {
        triggerError('Password must not exceed 72 UTF-8 bytes.');
        return;
      }
    } else if (!password) {
      triggerError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await onLogin({ email: normalizedEmail, password });
      } else {
        await onSignup({
          name: name.trim(),
          email: normalizedEmail,
          password,
          role,
          organization: organization.trim() || undefined,
        });
      }
    } catch (err) {
      triggerError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDemoClick(demoRole) {
    setError('');
    setDemoLoadingRole(demoRole);
    try {
      await onDemoLogin(demoRole);
    } catch (err) {
      triggerError(err.message || `Failed to start demo ${demoRole} session.`);
    } finally {
      setDemoLoadingRole(null);
    }
  }

  const isBusy = submitting || Boolean(demoLoadingRole);

  return (
    <div className="auth-layout">
      {/* Left / Hero Panel */}
      <motion.section
        className="auth-hero card"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        aria-label="About WinterRelay"
      >
        <div className="auth-aurora" aria-hidden="true" />
        <div className="auth-lantern-wrap" aria-hidden="true">
          <HangingLantern />
        </div>

        <div className="auth-hero-brand">
          <div className="brand-mark brand-mark-lg" aria-hidden="true">
            <SnowflakeCrest size={28} />
          </div>
          <div>
            <h1 className="auth-hero-title">WinterRelay</h1>
            <p className="auth-hero-tagline">Cold-Weather Relief Dispatch</p>
          </div>
        </div>

        <div className="auth-scene-wrap">
          <WinterCabinScene className="auth-cabin-svg" />
        </div>

        <p className="auth-mission">
          Rapidly route surplus hot meals, wool blankets, and winter jackets to local shelters before the cold sets in.
        </p>

        <div className="auth-stats">
          <div className="auth-stat-pill">
            <span className="auth-stat-value">
              {publicStats.loading ? '—' : publicStats.openListings}
            </span>
            <span className="auth-stat-label">Open Listings</span>
          </div>
          <div className="auth-stat-pill">
            <span className="auth-stat-value">
              {publicStats.loading ? '—' : publicStats.openNeeds}
            </span>
            <span className="auth-stat-label">Urgent Needs</span>
          </div>
        </div>
      </motion.section>

      {/* Right / Auth Card */}
      <motion.section
        className="auth-card card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08, ease: 'easeOut' }}
        aria-label={mode === 'login' ? 'Sign in to WinterRelay' : 'Create a WinterRelay account'}
      >
        <div className="auth-card-top">
          <div className="auth-tab-bar" role="tablist" aria-label="Authentication mode">
            {[
              { id: 'login', label: 'Sign In' },
              { id: 'signup', label: 'Sign Up' },
            ].map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`auth-tab-btn ${active ? 'is-active' : ''}`}
                  onClick={() => switchMode(tab.id)}
                  disabled={isBusy}
                >
                  {active && (
                    <motion.span
                      layoutId="auth-tab-pill"
                      className="auth-tab-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  <span className="auth-tab-label">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="auth-accent-slot">
            <AnimatePresence mode="wait">
              <motion.div
                key={mode}
                initial={{ opacity: 0, scale: 0.85, rotate: -6 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.85, rotate: 6 }}
                transition={{ duration: 0.22 }}
              >
                <AuthAccentArt mode={mode} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <motion.div
          key={shakeKey}
          animate={
            shakeKey > 0 && error
              ? { x: [0, -8, 8, -5, 5, 0] }
              : { x: 0 }
          }
          transition={{ duration: 0.36 }}
        >
          {error && (
            <div className="alert alert-error auth-error-banner" role="alert">
              <span>{error}</span>
            </div>
          )}
        </motion.div>

        <AnimatePresence mode="wait">
          <motion.form
            key={mode}
            className="form-stack auth-form"
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            noValidate
          >
            {mode === 'signup' && (
              <>
                <div className="form-row-2">
                  <div className="field">
                    <label htmlFor={nameId}>Full Name</label>
                    <input
                      id={nameId}
                      type="text"
                      autoComplete="name"
                      placeholder="e.g. Aarav Sharma"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor={orgId}>Organization (optional)</label>
                    <input
                      id={orgId}
                      type="text"
                      autoComplete="organization"
                      placeholder="e.g. City Kitchen"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                    />
                  </div>
                </div>

                <div className="field">
                  <span className="field-label-text">Choose Your Role</span>
                  <div className="role-grid" role="radiogroup" aria-label="Account role">
                    {ROLE_OPTIONS.map((opt) => {
                      const active = role === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          className={`role-option ${active ? 'is-active' : ''}`}
                          onClick={() => setRole(opt.id)}
                        >
                          {active && (
                            <motion.span
                              layoutId="role-active-ring"
                              className="role-active-ring"
                              transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                            />
                          )}
                          <span className="role-option-content">
                            <span className="role-option-icon">
                              <RoleIcon role={opt.id} size={18} />
                            </span>
                            <span className="role-option-title">{opt.label}</span>
                            <span className="role-option-hint">{opt.hint}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            <div className="field">
              <label htmlFor={emailId}>Email Address</label>
              <input
                id={emailId}
                type="email"
                autoComplete="email"
                placeholder="you@example.org"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor={passwordId}>
                Password {mode === 'signup' && <span className="field-hint">(min. 8 chars)</span>}
              </label>
              <div className="password-wrap">
                <input
                  id={passwordId}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  placeholder={mode === 'signup' ? 'At least 8 characters' : 'Enter your password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <motion.button
              type="submit"
              className="btn btn-primary auth-submit-btn"
              disabled={isBusy}
              whileHover={{ scale: isBusy ? 1 : 1.015 }}
              whileTap={{ scale: isBusy ? 1 : 0.985 }}
            >
              {submitting ? (
                <>
                  <span className="btn-spinner" aria-hidden="true" />
                  <span>{mode === 'login' ? 'Signing in...' : 'Creating account...'}</span>
                </>
              ) : mode === 'login' ? (
                'Sign In to Dispatch'
              ) : (
                'Create Account'
              )}
            </motion.button>
          </motion.form>
        </AnimatePresence>

        {/* Instant Demo Section */}
        <div className="demo-section">
          <div className="demo-divider">
            <span>Try Instant Demo</span>
          </div>
          <p className="demo-caption">
            Explore any portal in one click — no password needed.
          </p>
          <div className="demo-btn-grid">
            {DEMO_OPTIONS.map((opt) => {
              const loadingThis = demoLoadingRole === opt.role;
              const cls =
                opt.tone === 'primary'
                  ? 'btn btn-primary btn-sm'
                  : opt.tone === 'teal'
                    ? 'btn btn-success btn-sm'
                    : 'btn btn-secondary btn-sm';
              return (
                <motion.button
                  key={opt.role}
                  type="button"
                  className={`${cls} demo-role-btn`}
                  disabled={isBusy}
                  onClick={() => handleDemoClick(opt.role)}
                  whileHover={{ y: isBusy ? 0 : -2 }}
                  whileTap={{ scale: isBusy ? 1 : 0.97 }}
                >
                  {loadingThis ? (
                    <span className="btn-spinner" aria-hidden="true" />
                  ) : (
                    <RoleIcon role={opt.role} size={15} />
                  )}
                  <span>{loadingThis ? 'Entering...' : opt.label}</span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </motion.section>
    </div>
  );
}
