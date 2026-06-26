export function getSessionUser(req) {
  try {
    const raw = req.cookies?.cpr_session;
    if (!raw) return null;
    const data = JSON.parse(Buffer.from(raw, 'base64').toString());
    if (data.exp < Date.now()) return null;
    return { username: data.username, role: data.role };
  } catch {
    return null;
  }
}

export function requireAuth(handler) {
  return async (req, res) => {
    const user = getSessionUser(req);
    if (!user) return res.status(401).json({ error: 'No autenticado' });
    req.user = user;
    return handler(req, res);
  };
}

export function requireAdmin(handler) {
  return async (req, res) => {
    const user = getSessionUser(req);
    if (!user) return res.status(401).json({ error: 'No autenticado' });
    if (user.role !== 'admin') return res.status(403).json({ error: 'Acceso denegado' });
    req.user = user;
    return handler(req, res);
  };
}
