import Link from 'next/link';
import CyberLayout from '../../components/CyberLayout';
import { getSessionUser } from '../../lib/auth';

export async function getServerSideProps({ req }) {
  const user = getSessionUser(req);
  if (!user) return { redirect: { destination: '/login', permanent: false } };
  return { props: { user } };
}

const HUB_CARDS = [
  {
    href: '/wiki/personajes',
    label: 'EDGERUNNERS',
    subtitle: 'Personajes de la campaña',
    icon: '◈',
    color: 'var(--neon-pink)',
    glow: 'var(--glow-pink)',
    desc: 'Los jugadores, sus historias, stats y trasfondos.',
  },
  {
    href: '/wiki/creacion',
    label: 'CHARACTER BUILD',
    subtitle: 'Creación de personaje',
    icon: '⚙',
    color: 'var(--neon-cyan)',
    glow: 'var(--glow-cyan)',
    desc: 'Guía de stats, roles, habilidades y equipamiento inicial.',
  },
  {
    href: '/wiki/mundo',
    label: 'NIGHT CITY',
    subtitle: 'El mundo',
    icon: '◉',
    color: 'var(--neon-yellow)',
    glow: 'var(--glow-yellow)',
    desc: 'La ciudad, las facciones, el tiempo y la campaña.',
  },
  {
    href: '/wiki/sesion',
    label: 'MISIÓN ACTIVA',
    subtitle: 'La sesión',
    icon: '▶',
    color: 'var(--neon-green, #00ff9d)',
    glow: '0 0 8px #00ff9d, 0 0 20px rgba(0,255,157,0.4)',
    desc: 'Briefing, objetivos, NPCs y notas de la sesión actual.',
  },
];

export default function WikiHub({ user }) {
  return (
    <CyberLayout user={user}>
      <style>{`
        .hub-title {
          position: relative;
          animation: hub-glitch 9s infinite;
          text-shadow: 0 0 12px #ff006e, 0 0 30px rgba(255,0,110,0.4), 0 0 60px rgba(255,0,110,0.12);
        }
        .hub-title::before,
        .hub-title::after {
          content: 'CYBERPUNK';
          position: absolute;
          left: 0; right: 0; top: 0;
          font-family: inherit;
          font-weight: inherit;
          letter-spacing: inherit;
          text-align: center;
          pointer-events: none;
          opacity: 0;
        }
        .hub-title::before {
          color: #00ffff;
          animation: hub-before 9s infinite;
          clip-path: polygon(0 0, 100% 0, 100% 38%, 0 38%);
        }
        .hub-title::after {
          color: #ffe600;
          animation: hub-after 9s infinite;
          clip-path: polygon(0 62%, 100% 62%, 100% 100%, 0 100%);
        }
        @keyframes hub-glitch {
          0%, 83%, 100% { transform: none; filter: none; color: #ff006e; }
          84%  { transform: translateX(-5px) skewX(-3deg); filter: brightness(1.4); }
          85%  { transform: translateX(5px)  skewX(3deg); }
          86%  { transform: translateX(-2px); color: #ffe600; filter: brightness(0.75);
                 text-shadow: 0 0 12px #ffe600; }
          87%  { transform: none; color: #ff006e;
                 text-shadow: 0 0 14px #ff006e, 0 0 35px rgba(255,0,110,0.5); }
          88%  { transform: translateX(3px); filter: brightness(1.6); }
          89%  { transform: none; filter: none; }
        }
        @keyframes hub-before {
          0%, 83%, 100% { opacity: 0; transform: none; }
          84%  { opacity: 0.85; transform: translateX(-9px); }
          85%  { opacity: 0.55; transform: translateX(9px); }
          86%  { opacity: 0; }
          88%  { opacity: 0.5; transform: translateX(-4px); }
          89%  { opacity: 0; }
        }
        @keyframes hub-after {
          0%, 83%, 100% { opacity: 0; transform: none; }
          84%  { opacity: 0.7; transform: translateX(8px); }
          85%  { opacity: 0.45; transform: translateX(-8px); }
          87%  { opacity: 0; }
          88%  { opacity: 0.55; transform: translateX(4px); }
          89%  { opacity: 0; }
        }
        .hub-red {
          animation: hub-red-pulse 4s ease-in-out infinite;
        }
        @keyframes hub-red-pulse {
          0%, 100% { opacity: 0.8; letter-spacing: 0.6em;
                     text-shadow: 0 0 8px #00ffff, 0 0 20px rgba(0,255,255,0.35); }
          50%       { opacity: 1; letter-spacing: 0.7em;
                     text-shadow: 0 0 16px #00ffff, 0 0 45px rgba(0,255,255,0.6), 0 0 80px rgba(0,255,255,0.12); }
        }
      `}</style>

      {/* Hero */}
      <div style={{ textAlign: 'center', marginBottom: '3rem', paddingTop: '1rem' }}>
        <div className="hub-title" style={{
          fontFamily: 'Orbitron, sans-serif',
          fontSize: 'clamp(2rem, 6vw, 3.5rem)',
          fontWeight: 900,
          color: 'var(--neon-pink)',
          letterSpacing: '0.15em',
          lineHeight: 1,
        }}>
          CYBERPUNK
        </div>
        <div className="hub-red" style={{
          fontFamily: 'Orbitron, sans-serif',
          fontSize: 'clamp(1rem, 3vw, 1.5rem)',
          fontWeight: 400,
          color: 'var(--neon-cyan)',
          letterSpacing: '0.6em',
          marginTop: '0.3rem',
        }}>
          R E D
        </div>
        <div style={{
          width: 200, height: 1,
          background: 'linear-gradient(90deg, transparent, var(--neon-pink), var(--neon-cyan), transparent)',
          margin: '1.25rem auto',
        }} />
        <div style={{
          fontFamily: 'Share Tech Mono, monospace',
          fontSize: '0.75rem',
          color: 'var(--text-3)',
          letterSpacing: '0.2em',
        }}>
          &gt; SELECCIONA UN MÓDULO PARA COMENZAR
        </div>
      </div>

      {/* Hub cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
        gap: '1.25rem',
        marginBottom: '3rem',
      }}>
        {HUB_CARDS.map(({ href, label, subtitle, icon, color, glow, desc }) => (
          <Link key={href} href={href} style={{ textDecoration: 'none' }}>
            <div className="cyber-card corner-tl" style={{
              padding: '1.75rem 1.5rem',
              borderRadius: 4,
              cursor: 'pointer',
              transition: 'all 0.25s ease',
              position: 'relative',
              overflow: 'hidden',
              minHeight: 180,
            }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = color;
              e.currentTarget.style.boxShadow = glow;
              e.currentTarget.style.transform = 'translateY(-3px)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = 'var(--border-card)';
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.transform = 'none';
            }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.75rem', filter: `drop-shadow(${glow.split(',')[0].replace('0 0 8px', '0 0 4px')})` }}>
                <span style={{ color }}>{icon}</span>
              </div>
              <div style={{
                fontFamily: 'Orbitron, sans-serif',
                fontSize: '0.85rem',
                fontWeight: 700,
                color,
                letterSpacing: '0.1em',
                marginBottom: '0.25rem',
              }}>
                {label}
              </div>
              <div style={{
                fontFamily: 'Share Tech Mono, monospace',
                fontSize: '0.65rem',
                color: 'var(--text-4)',
                letterSpacing: '0.1em',
                marginBottom: '0.75rem',
                textTransform: 'uppercase',
              }}>
                {subtitle}
              </div>
              <div style={{
                fontFamily: 'Rajdhani, sans-serif',
                fontSize: '0.9rem',
                color: 'var(--text-3)',
                lineHeight: 1.5,
              }}>
                {desc}
              </div>
              {/* Bottom arrow */}
              <div style={{
                position: 'absolute', bottom: '1rem', right: '1.25rem',
                fontFamily: 'Orbitron, sans-serif',
                fontSize: '0.6rem',
                color,
                opacity: 0.5,
                letterSpacing: '0.15em',
              }}>
                ACCEDER ›
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Status bar */}
      <div style={{
        borderTop: '1px solid rgba(0,255,255,0.1)',
        paddingTop: '1.5rem',
        display: 'flex',
        gap: '2rem',
        flexWrap: 'wrap',
      }}>
        {[
          { label: 'SISTEMA', value: 'EN LÍNEA', color: 'var(--neon-green, #00ff9d)' },
          { label: 'CAMPAÑA', value: 'SESIÓN 1', color: 'var(--neon-yellow)' },
          { label: 'CIUDAD', value: 'NIGHT CITY', color: 'var(--neon-pink)' },
          { label: 'AÑO', value: '2045', color: 'var(--neon-cyan)' },
        ].map(({ label, value, color }) => (
          <div key={label}>
            <div style={{
              fontFamily: 'Orbitron, sans-serif',
              fontSize: '0.55rem',
              color: 'var(--text-4)',
              letterSpacing: '0.2em',
              marginBottom: '0.2rem',
            }}>
              {label}
            </div>
            <div style={{
              fontFamily: 'Share Tech Mono, monospace',
              fontSize: '0.8rem',
              color,
              textShadow: color === 'var(--neon-pink)' ? 'var(--glow-pink)' :
                          color === 'var(--neon-cyan)' ? 'var(--glow-cyan)' :
                          color === 'var(--neon-yellow)' ? 'var(--glow-yellow)' : 'none',
            }}>
              {value}
            </div>
          </div>
        ))}
      </div>
    </CyberLayout>
  );
}
