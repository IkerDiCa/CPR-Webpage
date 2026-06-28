import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';

function NetworkCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const nodes = Array.from({ length: 38 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      color: Math.random() > 0.35 ? '#00ffff' : '#ff006e',
      size: Math.random() * 1.4 + 0.6,
      pulse: Math.random() * Math.PI * 2,
      pulseSpeed: 0.015 + Math.random() * 0.02,
    }));

    let animId;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      nodes.forEach(n => {
        n.x += n.vx;
        n.y += n.vy;
        n.pulse += n.pulseSpeed;
        if (n.x < 0 || n.x > canvas.width)  n.vx *= -1;
        if (n.y < 0 || n.y > canvas.height) n.vy *= -1;
      });

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 140) {
            const pulse = (Math.sin(nodes[i].pulse) + 1) / 2;
            const alpha = (1 - dist / 140) * 0.28 * (0.65 + pulse * 0.35);
            const isC = nodes[i].color === '#00ffff';
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.strokeStyle = isC ? `rgba(0,255,255,${alpha})` : `rgba(255,0,110,${alpha})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      nodes.forEach(n => {
        const pulse = (Math.sin(n.pulse) + 1) / 2;
        const glowSize = n.size * (1.3 + pulse * 1.2);
        const isC = n.color === '#00ffff';
        ctx.beginPath();
        ctx.arc(n.x, n.y, glowSize, 0, Math.PI * 2);
        const grd = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, glowSize);
        grd.addColorStop(0, isC ? `rgba(0,255,255,${0.7 + pulse * 0.3})` : `rgba(255,0,110,${0.7 + pulse * 0.3})`);
        grd.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grd;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.size * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = isC ? 'rgba(180,255,255,0.85)' : 'rgba(255,160,200,0.85)';
        ctx.fill();
      });

      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed', inset: 0,
        width: '100%', height: '100%',
        opacity: 0.18,
        zIndex: 0,
        pointerEvents: 'none',
      }}
    />
  );
}

const NAV_ITEMS = [
  { href: '/wiki',             label: 'HUB',          icon: '⬡', color: '#00ffff', glow: '0 0 8px #00ffff, 0 0 16px rgba(0,255,255,0.5)' },
  { href: '/wiki/personajes',  label: 'EDGERUNNERS',   icon: '◈', color: '#ff006e', glow: '0 0 8px #ff006e, 0 0 16px rgba(255,0,110,0.5)' },
  { href: '/wiki/creacion',    label: 'BUILD',        icon: '⚙', color: '#00ffff', glow: '0 0 8px #00ffff, 0 0 16px rgba(0,255,255,0.5)' },
  { href: '/wiki/mundo',       label: 'NIGHT CITY',   icon: '◉', color: '#ffe600', glow: '0 0 8px #ffe600, 0 0 16px rgba(255,230,0,0.5)' },
  { href: '/wiki/sesion',      label: 'MISIÓN',       icon: '▶', color: '#00ff9d', glow: '0 0 8px #00ff9d, 0 0 16px rgba(0,255,157,0.5)' },
];

export default function CyberLayout({ children, user }) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [time, setTime] = useState('');

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  async function handleLogout() {
    await fetch('/api/logout', { method: 'POST' });
    router.push('/login');
  }

  return (
    <div style={{ minHeight: '100vh', position: 'relative', zIndex: 1 }}>
      <NetworkCanvas />

      {/* ── TOP NAV ─────────────────────────────────────────────────────── */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        background: 'rgba(8,8,16,0.95)',
        borderBottom: '1px solid rgba(0,255,255,0.2)',
        backdropFilter: 'blur(16px)',
        boxShadow: '0 2px 20px rgba(0,255,255,0.08)',
      }}>
        {/* Neon top line */}
        <div style={{
          height: 2,
          background: 'linear-gradient(90deg, var(--neon-pink), var(--neon-cyan), var(--neon-yellow), var(--neon-pink))',
          backgroundSize: '200% 100%',
          animation: 'shimmer 4s linear infinite',
        }} />

        <div style={{
          maxWidth: 1200, margin: '0 auto',
          display: 'flex', alignItems: 'center',
          padding: '0 1.5rem', height: 56,
          gap: '1rem',
        }}>
          {/* Logo */}
          <Link href="/wiki" style={{ textDecoration: 'none', flexShrink: 0 }}>
            <span style={{
              fontFamily: 'Orbitron, sans-serif',
              fontWeight: 900,
              fontSize: '1.1rem',
              color: 'var(--neon-pink)',
              textShadow: 'var(--glow-pink)',
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
            }}>
              CPR<span style={{ color: 'var(--neon-cyan)', margin: '0 0.15em' }}>://</span>RED
            </span>
          </Link>

          {/* Desktop nav */}
          <div style={{ display: 'flex', gap: '0.15rem', flex: 1 }} className="hide-mobile">
            {NAV_ITEMS.map(({ href, label, icon, color, glow }) => {
              const active = router.asPath.split('?')[0] === href;
              return (
                <Link key={href} href={href} style={{ textDecoration: 'none' }}>
                  <span style={{
                    display: 'flex', alignItems: 'center', gap: '0.4rem',
                    padding: '0.4rem 0.85rem',
                    fontFamily: 'Orbitron, sans-serif',
                    fontSize: '0.65rem',
                    fontWeight: 600,
                    letterSpacing: '0.12em',
                    color: active ? color : 'rgba(240,240,255,0.5)',
                    borderBottom: active ? `2px solid ${color}` : '2px solid transparent',
                    textShadow: active ? glow : 'none',
                    transition: 'all 0.2s',
                    cursor: 'pointer',
                  }}>
                    <span style={{
                      fontSize: '0.75rem',
                      filter: active ? `drop-shadow(0 0 4px ${color})` : 'none',
                      transition: 'filter 0.2s',
                    }}>{icon}</span>
                    {label}
                  </span>
                </Link>
              );
            })}
          </div>

          {/* Clock + user */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginLeft: 'auto', flexShrink: 0 }}>
            <span style={{
              fontFamily: 'Share Tech Mono, monospace',
              fontSize: '0.7rem',
              color: 'var(--neon-yellow)',
              textShadow: 'var(--glow-yellow)',
              opacity: 0.8,
            }} className="hide-mobile">
              {time}
            </span>
            {user && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <span style={{
                  fontFamily: 'Share Tech Mono, monospace',
                  fontSize: '0.65rem',
                  color: user.role === 'admin' ? 'var(--neon-pink)' : 'var(--text-3)',
                  textShadow: user.role === 'admin' ? 'var(--glow-pink)' : 'none',
                }}>
                  [{user.username}]
                </span>
                <button onClick={handleLogout} style={{
                  background: 'none',
                  border: '1px solid rgba(255,0,110,0.4)',
                  color: 'rgba(255,0,110,0.7)',
                  padding: '0.25rem 0.6rem',
                  fontFamily: 'Orbitron, sans-serif',
                  fontSize: '0.55rem',
                  letterSpacing: '0.1em',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}>
                  EXIT
                </button>
              </div>
            )}
            {/* Mobile menu button */}
            <button
              onClick={() => setMenuOpen(v => !v)}
              className="show-mobile"
              style={{
                background: 'none', border: 'none',
                color: 'var(--neon-cyan)', cursor: 'pointer',
                fontSize: '1.2rem', padding: '0.2rem',
              }}
            >
              {menuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div style={{
            borderTop: '1px solid rgba(0,255,255,0.15)',
            padding: '0.5rem 1.5rem 1rem',
            display: 'flex', flexDirection: 'column', gap: '0.25rem',
          }}>
            {NAV_ITEMS.map(({ href, label, icon, color, glow }) => {
              const active = router.asPath.split('?')[0] === href;
              return (
              <Link key={href} href={href} style={{ textDecoration: 'none' }}
                onClick={() => setMenuOpen(false)}>
                <span style={{
                  display: 'flex', alignItems: 'center', gap: '0.5rem',
                  padding: '0.6rem 0.5rem',
                  fontFamily: 'Orbitron, sans-serif',
                  fontSize: '0.7rem',
                  letterSpacing: '0.1em',
                  color: active ? color : 'var(--text-3)',
                  textShadow: active ? glow : 'none',
                  borderBottom: '1px solid rgba(0,255,255,0.08)',
                }}>
                  <span style={{ filter: active ? `drop-shadow(0 0 4px ${color})` : 'none' }}>{icon}</span> {label}
                </span>
              </Link>
              );
            })}
          </div>
        )}
      </nav>

      {/* ── CONTENT ─────────────────────────────────────────────────────── */}
      <main style={{
        maxWidth: 1200, margin: '0 auto',
        padding: '80px 1.5rem 3rem',
        position: 'relative', zIndex: 1,
      }}>
        {children}
      </main>

      {/* ── FOOTER ──────────────────────────────────────────────────────── */}
      <footer style={{
        textAlign: 'center',
        padding: '1.5rem',
        borderTop: '1px solid rgba(0,255,255,0.1)',
        fontFamily: 'Share Tech Mono, monospace',
        fontSize: '0.65rem',
        color: 'var(--text-4)',
        position: 'relative', zIndex: 1,
      }}>
        <span style={{ color: 'var(--neon-pink)', opacity: 0.6 }}>NIGHT CITY</span>
        <span style={{ margin: '0 0.5rem', opacity: 0.3 }}>//</span>
        <span>2045</span>
        <span style={{ margin: '0 0.5rem', opacity: 0.3 }}>//</span>
        <span style={{ color: 'var(--neon-cyan)', opacity: 0.6 }}>CYBERPUNK: RED</span>
      </footer>

      <style>{`
        @keyframes shimmer {
          0%   { background-position: 0% 50%; }
          100% { background-position: 200% 50%; }
        }
        @media (max-width: 768px) {
          .hide-mobile { display: none !important; }
        }
        @media (min-width: 769px) {
          .show-mobile { display: none !important; }
        }
      `}</style>
    </div>
  );
}
