import fs from 'fs';
import path from 'path';
import { useState, useEffect } from 'react';
import CyberLayout from '../../components/CyberLayout';
import WikiContent from '../../components/WikiContent';
import AdminEditor from '../../components/AdminEditor';
import { getSessionUser } from '../../lib/auth';

const PAGE_META = {
  personajes: {
    title: 'EDGERUNNERS',
    subtitle: 'Personajes de la campaña',
    icon: '◈',
    color: 'var(--neon-pink)',
    glow: 'var(--glow-pink)',
  },
  creacion: {
    title: 'CHARACTER BUILD',
    subtitle: 'Creación de personaje',
    icon: '⚙',
    color: 'var(--neon-cyan)',
    glow: 'var(--glow-cyan)',
  },
  mundo: {
    title: 'NIGHT CITY',
    subtitle: 'El mundo y la campaña',
    icon: '◉',
    color: 'var(--neon-yellow)',
    glow: 'var(--glow-yellow)',
  },
  sesion: {
    title: 'MISIÓN ACTIVA',
    subtitle: 'Sesión actual',
    icon: '▶',
    color: '#00ff9d',
    glow: '0 0 8px #00ff9d, 0 0 20px rgba(0,255,157,0.4)',
  },
};

export async function getServerSideProps({ req, params }) {
  const user = getSessionUser(req);
  if (!user) return { redirect: { destination: '/login', permanent: false } };

  const slug = params.slug;
  const contentDir = path.join(process.cwd(), 'content');
  const filePath = path.join(contentDir, `${slug}.md`);

  let content = '';
  try {
    if (filePath.startsWith(contentDir)) {
      content = fs.readFileSync(filePath, 'utf8');
    }
  } catch {
    // File doesn't exist yet, that's OK
  }

  return { props: { user, slug, content } };
}

export default function WikiPage({ user, slug, content: initialContent }) {
  const [content, setContent] = useState(initialContent);
  useEffect(() => { setContent(initialContent); }, [slug]);
  const meta = PAGE_META[slug] || {
    title: slug.toUpperCase(),
    subtitle: 'Página de la campaña',
    icon: '◆',
    color: 'var(--neon-cyan)',
    glow: 'var(--glow-cyan)',
  };

  return (
    <CyberLayout user={user}>
      {/* Page header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
          <span style={{ fontSize: '1.5rem', color: meta.color, filter: `drop-shadow(0 0 6px ${meta.color})` }}>
            {meta.icon}
          </span>
          <h1 style={{
            fontFamily: 'Orbitron, sans-serif',
            fontSize: 'clamp(1.2rem, 4vw, 2rem)',
            fontWeight: 900,
            color: meta.color,
            textShadow: meta.glow,
            letterSpacing: '0.1em',
            margin: 0,
          }}>
            {meta.title}
          </h1>
        </div>
        <div style={{
          fontFamily: 'Share Tech Mono, monospace',
          fontSize: '0.7rem',
          color: 'var(--text-4)',
          letterSpacing: '0.15em',
          marginBottom: '0.5rem',
        }}>
          &gt; {meta.subtitle.toUpperCase()}
        </div>
        <div style={{
          height: 1,
          background: `linear-gradient(90deg, ${meta.color}, transparent)`,
          opacity: 0.5,
          marginBottom: '1.5rem',
        }} />
      </div>

      {/* Admin editor (only visible for admin role) */}
      {user.role === 'admin' && (
        <AdminEditor
          slug={slug}
          initialContent={content}
          onSaved={setContent}
        />
      )}

      {/* Content */}
      <div className="cyber-card" style={{ padding: '1.75rem', borderRadius: 4 }}>
        <WikiContent content={content} />
      </div>
    </CyberLayout>
  );
}
