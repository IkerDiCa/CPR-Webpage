import fs from 'fs';
import path from 'path';
import { useState, useEffect } from 'react';
import CyberLayout from '../../components/CyberLayout';
import WikiContent from '../../components/WikiContent';
import AdminEditor from '../../components/AdminEditor';
import { getSessionUser } from '../../lib/auth';

const SECTIONS = [
  { id: 'stats',     label: 'LAS 9 STATS',    icon: '◉', color: '#00ffff' },
  { id: 'roles',     label: 'ROLES',           icon: '⚙', color: '#ff006e' },
  { id: 'habilidades',label: 'HABILIDADES',    icon: '◆', color: '#ffe600' },
  { id: 'humanidad', label: 'HUMANIDAD',       icon: '♡', color: '#9b00ff' },
  { id: 'combate',   label: 'COMBATE',         icon: '✦', color: '#ff006e' },
  { id: 'ficha',     label: 'FICHA',           icon: '▣', color: '#00ff9d' },
];

const ROLES = [
  { id: 'solo',       label: 'SOLO',       ability: 'Combat Awareness', color: '#ff006e', icon: '⚔' },
  { id: 'netrunner',  label: 'NETRUNNER',  ability: 'Interface',        color: '#00ffff', icon: '◈' },
  { id: 'tech',       label: 'TECH',       ability: 'Maker',            color: '#ffe600', icon: '⚙' },
  { id: 'medtech',    label: 'MEDTECH',    ability: 'Medicine',         color: '#00ff9d', icon: '✚' },
  { id: 'media',      label: 'MEDIA',      ability: 'Credibility',      color: '#ff9900', icon: '◎' },
  { id: 'lawman',     label: 'LAWMAN',     ability: 'Backup',           color: '#4488ff', icon: '◉' },
  { id: 'exec',       label: 'EXEC',       ability: 'Teamwork',         color: '#cc88ff', icon: '◆' },
  { id: 'fixer',      label: 'FIXER',      ability: 'Operator',         color: '#ff6644', icon: '◇' },
  { id: 'nomad',      label: 'NOMAD',      ability: 'Moto',             color: '#aabb44', icon: '▲' },
  { id: 'rockerboy',  label: 'ROCKERBOY',  ability: 'Charismatic Impact',color: '#ff44aa', icon: '♪' },
];

export async function getServerSideProps({ req }) {
  const user = getSessionUser(req);
  if (!user) return { redirect: { destination: '/login', permanent: false } };

  const base = path.join(process.cwd(), 'content', 'creacion');
  const content = {};

  for (const s of SECTIONS) {
    if (s.id === 'roles') {
      content.roles = {};
      for (const r of ROLES) {
        try { content.roles[r.id] = fs.readFileSync(path.join(base, 'roles', `${r.id}.md`), 'utf8'); }
        catch { content.roles[r.id] = ''; }
      }
    } else {
      try { content[s.id] = fs.readFileSync(path.join(base, `${s.id}.md`), 'utf8'); }
      catch { content[s.id] = ''; }
    }
  }

  return { props: { user, content } };
}

export default function CreacionPage({ user, content: initial }) {
  const [activeSection, setActiveSection] = useState('stats');
  const [activeRole, setActiveRole] = useState('solo');
  const [content, setContent] = useState(initial);

  useEffect(() => { setContent(initial); }, [JSON.stringify(initial)]);

  const section = SECTIONS.find(s => s.id === activeSection);
  const role = ROLES.find(r => r.id === activeRole);

  function updateRoleContent(roleId, val) {
    setContent(c => ({ ...c, roles: { ...c.roles, [roleId]: val } }));
  }

  return (
    <CyberLayout user={user}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem' }}>
          <span style={{ fontSize: '1.5rem', color: '#00ffff', filter: 'drop-shadow(0 0 6px #00ffff)' }}>⚙</span>
          <h1 style={{
            fontFamily: 'Orbitron, sans-serif', fontWeight: 900, margin: 0,
            fontSize: 'clamp(1.2rem, 4vw, 2rem)', color: '#00ffff',
            textShadow: '0 0 8px #00ffff, 0 0 20px rgba(0,255,255,0.4)',
            letterSpacing: '0.1em',
          }}>
            CHARACTER BUILD
          </h1>
        </div>
        <div style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: '0.7rem', color: 'rgba(240,240,255,0.42)', letterSpacing: '0.15em' }}>
          &gt; CREACIÓN DE PERSONAJE
        </div>
        <div style={{ height: 1, background: 'linear-gradient(90deg, #00ffff, transparent)', opacity: 0.5, marginTop: '0.75rem' }} />
      </div>

      {/* Section tabs */}
      <div style={{
        display: 'flex', gap: 0, marginBottom: '1.5rem',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        flexWrap: 'wrap',
      }}>
        {SECTIONS.map(s => (
          <button key={s.id} onClick={() => setActiveSection(s.id)} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            padding: '0.6rem 1rem',
            fontFamily: 'Orbitron, sans-serif', fontSize: '0.58rem', fontWeight: 600,
            letterSpacing: '0.1em', textTransform: 'uppercase',
            color: activeSection === s.id ? s.color : 'rgba(240,240,255,0.4)',
            borderBottom: activeSection === s.id ? `2px solid ${s.color}` : '2px solid transparent',
            textShadow: activeSection === s.id ? `0 0 8px ${s.color}` : 'none',
            transition: 'all 0.2s',
            position: 'relative', top: 1,
            whiteSpace: 'nowrap',
          }}>
            <span style={{ marginRight: '0.35rem', filter: activeSection === s.id ? `drop-shadow(0 0 4px ${s.color})` : 'none' }}>{s.icon}</span>
            {s.label}
          </button>
        ))}
      </div>

      {/* ── ROLES section ───────────────────────────────────────────────── */}
      {activeSection === 'roles' && (
        <>
          {/* Role selector grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
            gap: '0.5rem',
            marginBottom: '1.5rem',
          }}>
            {ROLES.map(r => (
              <button key={r.id} onClick={() => setActiveRole(r.id)} style={{
                background: activeRole === r.id ? `${r.color}18` : 'rgba(20,20,40,0.6)',
                border: `1px solid ${activeRole === r.id ? r.color : 'rgba(255,255,255,0.1)'}`,
                boxShadow: activeRole === r.id ? `0 0 12px ${r.color}44, inset 0 0 8px ${r.color}11` : 'none',
                color: activeRole === r.id ? r.color : 'rgba(240,240,255,0.55)',
                cursor: 'pointer', padding: '0.6rem 0.5rem',
                fontFamily: 'Orbitron, sans-serif', fontSize: '0.6rem', fontWeight: 700,
                letterSpacing: '0.08em', textTransform: 'uppercase',
                transition: 'all 0.2s', borderRadius: 3,
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.3rem',
              }}>
                <span style={{
                  fontSize: '1.2rem',
                  filter: activeRole === r.id ? `drop-shadow(0 0 5px ${r.color})` : 'none',
                  transition: 'filter 0.2s',
                }}>{r.icon}</span>
                <span>{r.label}</span>
                <span style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: '0.52rem', opacity: 0.7, fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>
                  {r.ability}
                </span>
              </button>
            ))}
          </div>

          {/* Role header */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '0.75rem',
            marginBottom: '1rem',
            padding: '0.75rem 1rem',
            background: `${role.color}0d`,
            border: `1px solid ${role.color}33`,
            borderRadius: 4,
          }}>
            <span style={{ fontSize: '1.5rem', filter: `drop-shadow(0 0 6px ${role.color})` }}>{role.icon}</span>
            <div>
              <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '1rem', fontWeight: 900, color: role.color, textShadow: `0 0 8px ${role.color}` }}>
                {role.label}
              </div>
              <div style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: '0.65rem', color: 'rgba(240,240,255,0.5)', marginTop: '0.15rem' }}>
                Habilidad especial: {role.ability}
              </div>
            </div>
          </div>

          {/* Admin editor for this role */}
          {user.role === 'admin' && (
            <AdminEditor
              key={activeRole}
              slug={`creacion/roles/${activeRole}`}
              initialContent={content.roles?.[activeRole] || ''}
              onSaved={val => updateRoleContent(activeRole, val)}
            />
          )}

          {/* Role content */}
          <div className="cyber-card" style={{ padding: '1.75rem', borderRadius: 4 }}>
            <WikiContent content={content.roles?.[activeRole]} />
          </div>
        </>
      )}

      {/* ── Other sections ───────────────────────────────────────────────── */}
      {activeSection !== 'roles' && (
        <>
          {user.role === 'admin' && (
            <AdminEditor
              key={activeSection}
              slug={`creacion/${activeSection}`}
              initialContent={content[activeSection] || ''}
              onSaved={val => setContent(c => ({ ...c, [activeSection]: val }))}
            />
          )}
          <div className="cyber-card" style={{ padding: '1.75rem', borderRadius: 4 }}>
            <WikiContent content={content[activeSection]} />
          </div>
        </>
      )}
    </CyberLayout>
  );
}
