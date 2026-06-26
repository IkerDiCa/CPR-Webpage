import fs from 'fs';
import path from 'path';
import { requireAdmin } from '../../lib/auth';

export default requireAdmin(async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { slug, content } = req.body;
  if (!slug || typeof content !== 'string') {
    return res.status(400).json({ error: 'Faltan campos' });
  }

  // Sanitize slug: only allow alphanumeric, hyphens, slashes
  const clean = slug.replace(/[^a-z0-9\-\/]/gi, '');
  if (!clean) return res.status(400).json({ error: 'Slug inválido' });

  const contentDir = path.join(process.cwd(), 'content');
  const filePath = path.join(contentDir, `${clean}.md`);

  // Prevent path traversal
  if (!filePath.startsWith(contentDir)) {
    return res.status(400).json({ error: 'Ruta inválida' });
  }

  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');

  return res.status(200).json({ ok: true });
});
