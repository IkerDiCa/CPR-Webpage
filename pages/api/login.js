import bcrypt from 'bcryptjs';

// Run `npm run add-user` to generate new users and paste here
const USERS = {
  "admin": {
    "username": "admin",
    "passwordHash": "$2b$10$dAQLM3sLnQvgnQABwhqLfuZppWA2rDU6rfrFzhY/41khY4grXqa4i",
    "role": "admin"
  },
  "test": {
    "username": "test",
    "passwordHash": "$2b$10$Nl0/OL1LKyZf9zRTdanA/OUeKbp/FpzD7kTOoOy4CM5kJ9NxFr6C2",
    "role": "player"
  }
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { username, password } = req.body;
  const user = USERS[username];

  if (!user) {
    return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
  }

  // Simple session via signed cookie-like approach using a token stored in cookie
  const sessionData = Buffer.from(JSON.stringify({
    username: user.username,
    role: user.role,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  })).toString('base64');

  res.setHeader('Set-Cookie', [
    `cpr_session=${sessionData}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 7}`,
  ]);

  return res.status(200).json({ username: user.username, role: user.role });
}
