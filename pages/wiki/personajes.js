import fs from 'fs';
import path from 'path';
import { useState, useEffect } from 'react';
import CyberLayout from '../../components/CyberLayout';
import WikiContent from '../../components/WikiContent';
import AdminEditor from '../../components/AdminEditor';
import { getSessionUser } from '../../lib/auth';

const TABS = [
  { id: 'party',      label: 'PARTY PRINCIPAL',        icon: '◈', color: '#ff006e' },
  { id: 'relevantes', label: 'PERSONAJES RELEVANTES',  icon: '◆', color: '#ffe600' },
  { id: 'secundarios',label: 'SECUNDARIOS',             icon: '◇', color: '#00ffff' },
];

export async function getServerSideProps({ req }) {
  const user = getSessionUser(req);
  if (!user) return { redirect: { destination: '/login', permanent: false } };

  const base = path.join(process.cwd(), 'content', 'personajes');
  const content = {};
  for (const tab of TABS) {
    try { content[tab.id] = fs.readFileSync(path.join(base, `${tab.id}.md`), 'utf8'); }
    catch { content[tab.id] = ''; }
  }
  return { props: { user, content } };
}

export default function PersonajesPage({ user, content: initial }) {
  const [active, setActive] = useState('party');
  const [content, setContent] = useState(initial);

  useEffect(() => { setContent(initial); }, [JSON.stringify(initial)]);

  const tab = TABS.find(t => t.id === active);

  return (
    <CyberLayout user={user}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem' }}>
          <span style={{ fontSize: '1.5rem', color: '#ff006e', filter: 'drop-shadow(0 0 6px #ff006e)' }}>◈</span>
          <h1 style={{
            fontFamily: 'Orbitron, sans-serif', fontWeight: 900, margin: 0,
            fontSize: 'clamp(1.2rem, 4vw, 2rem)', color: '#ff006e',
            textShadow: '0 0 8px #ff006e, 0 0 20px rgba(255,0,110,0.4)',
            letterSpacing: '0.1em',
          }}>
            EDGERUNNERS
          </h1>
        </div>
        <div style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: '0.7rem', color: 'rgba(240,240,255,0.42)', letterSpacing: '0.15em' }}>
          &gt; PERSONAJES DE LA CAMPAÑA
        </div>
        <div style={{ height: 1, background: 'linear-gradient(90deg, #ff006e, transparent)', opacity: 0.5, marginTop: '0.75rem' }} />
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0', marginBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setActive(t.id)} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            padding: '0.6rem 1.2rem',
            fontFamily: 'Orbitron, sans-serif', fontSize: '0.6rem', fontWeight: 600,
            letterSpacing: '0.1em', textTransform: 'uppercase',
            color: active === t.id ? t.color : 'rgba(240,240,255,0.4)',
            borderBottom: active === t.id ? `2px solid ${t.color}` : '2px solid transparent',
            textShadow: active === t.id ? `0 0 8px ${t.color}` : 'none',
            transition: 'all 0.2s',
            position: 'relative', top: 1,
          }}>
            <span style={{ marginRight: '0.4rem', filter: active === t.id ? `drop-shadow(0 0 4px ${t.color})` : 'none' }}>{t.icon}</span>
            {t.label}
          </button>
        ))}
      </div>

      {/* Admin editor */}
      {user.role === 'admin' && (
        <AdminEditor
          key={active}
          slug={`personajes/${active}`}
          initialContent={content[active]}
          onSaved={val => setContent(c => ({ ...c, [active]: val }))}
        />
      )}

      {/* Content */}
      <div className="cyber-card" style={{ padding: '1.75rem', borderRadius: 4 }}>
        <WikiContent content={content[active]} />
      </div>
    </CyberLayout>
  );
}
