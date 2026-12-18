import jwt from 'jsonwebtoken';

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || !secret.trim()) {
    throw new Error(
      'Missing required environment variable JWT_SECRET. Set JWT_SECRET before starting the server.'
    );
  }
  return secret;
}

export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required (missing Bearer token)' });
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return res.status(401).json({ error: 'Authentication required (empty Bearer token)' });
  }

  let secret;
  try {
    secret = getJwtSecret();
  } catch (err) {
    console.error('Auth configuration error:', err.message);
    return res.status(500).json({ error: 'Server authentication is misconfigured' });
  }

  try {
    const payload = jwt.verify(token, secret, { algorithms: ['HS256'] });
    req.user = {
      id: payload.sub,
      name: payload.name,
      email: payload.email,
      role: payload.role,
      is_demo: Boolean(payload.is_demo),
    };
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired. Please sign in again.' });
    }
    return res.status(401).json({ error: 'Invalid authentication token' });
  }
}

export function requireRole(...roles) {
  const allowed = new Set(roles);
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    if (!allowed.has(req.user.role)) {
      return res.status(403).json({
        error: `This action requires role: ${roles.join(' or ')}`,
      });
    }
    return next();
  };
}
