import fs from 'fs';
import path from 'path';
import { requireAdmin } from '../../lib/auth';

export const config = { api: { bodyParser: false } };

export default requireAdmin(async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  // Parse multipart manually without multer to avoid binary dependency issues
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const body = Buffer.concat(chunks);

  // Extract boundary from content-type
  const ct = req.headers['content-type'] || '';
  const boundaryMatch = ct.match(/boundary=([^\s;]+)/);
  if (!boundaryMatch) return res.status(400).json({ error: 'Sin boundary' });

  const boundary = '--' + boundaryMatch[1];
  const parts = body.toString('binary').split(boundary);

  for (const part of parts) {
    if (!part.includes('Content-Disposition')) continue;
    const cdMatch = part.match(/filename="([^"]+)"/);
    if (!cdMatch) continue;

    const filename = cdMatch[1].replace(/[^a-z0-9.\-_]/gi, '_');
    const ext = path.extname(filename).toLowerCase();
    if (!['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'].includes(ext)) {
      return res.status(400).json({ error: 'Tipo de archivo no permitido' });
    }

    const headerEnd = part.indexOf('\r\n\r\n');
    if (headerEnd === -1) continue;

    const fileDataStr = part.slice(headerEnd + 4, part.lastIndexOf('\r\n'));
    const fileData = Buffer.from(fileDataStr, 'binary');

    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    fs.mkdirSync(uploadDir, { recursive: true });

    const saveName = `${Date.now()}_${filename}`;
    fs.writeFileSync(path.join(uploadDir, saveName), fileData);

    return res.status(200).json({ url: `/uploads/${saveName}` });
  }

  return res.status(400).json({ error: 'No se encontró archivo' });
});
