import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import { getSessionUser } from '../lib/auth';

export async function getServerSideProps({ req }) {
  const user = getSessionUser(req);
  if (user) return { redirect: { destination: '/wiki', permanent: false } };
  return { props: {} };
}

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

    const COUNT = 55;
    const nodes = Array.from({ length: COUNT }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      color: Math.random() > 0.45 ? '#00ffff' : '#ff006e',
      size: Math.random() * 1.8 + 0.8,
      pulse: Math.random() * Math.PI * 2,
      pulseSpeed: 0.02 + Math.random() * 0.03,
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

      // Connections
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 160) {
            const alpha = (1 - dist / 160) * 0.35;
            const pulse = (Math.sin(nodes[i].pulse) + 1) / 2;
            const finalAlpha = alpha * (0.6 + pulse * 0.4);
            // Pick color based on which node is dominant
            const lineColor = nodes[i].color === '#00ffff' ? `rgba(0,255,255,${finalAlpha})` : `rgba(255,0,110,${finalAlpha})`;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.strokeStyle = lineColor;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }

      // Nodes
      nodes.forEach(n => {
        const pulse = (Math.sin(n.pulse) + 1) / 2;
        const glowSize = n.size * (1.5 + pulse * 1.5);
        ctx.beginPath();
        ctx.arc(n.x, n.y, glowSize, 0, Math.PI * 2);
        const isC = n.color === '#00ffff';
        const grd = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, glowSize);
        grd.addColorStop(0, isC ? `rgba(0,255,255,${0.8 + pulse * 0.2})` : `rgba(255,0,110,${0.8 + pulse * 0.2})`);
        grd.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grd;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.size * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = n.color === '#00ffff' ? 'rgba(200,255,255,0.9)' : 'rgba(255,180,220,0.9)';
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
        opacity: 0.55,
        zIndex: 0,
        pointerEvents: 'none',
      }}
    />
  );
}

export default function Login() {
  const router = useRouter();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error de conexión');
      router.push('/wiki');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #060610 0%, #0b0320 50%, #060610 100%)',
      padding: '2rem',
      position: 'relative',
    }}>
      <NetworkCanvas />

      {/* Scanlines */}
      <div style={{
        position: 'fixed', inset: 0,
        background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,255,255,0.012) 2px, rgba(0,255,255,0.012) 4px)',
        pointerEvents: 'none',
        zIndex: 1,
      }} />

      <div style={{
        width: '100%', maxWidth: 420,
        position: 'relative', zIndex: 2,
      }}>
        {/* Logo con glitch */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div className="logo-glitch" style={{
            fontFamily: 'Orbitron, sans-serif',
            fontSize: '3rem',
            fontWeight: 900,
            color: '#ff006e',
            letterSpacing: '0.25em',
            lineHeight: 1,
            position: 'relative',
          }}>
            CPR
          </div>
          <div style={{
            fontFamily: 'Orbitron, sans-serif',
            fontSize: '0.7rem',
            color: '#00ffff',
            letterSpacing: '0.5em',
            marginTop: '0.35rem',
            animation: 'cyan-pulse 3s ease-in-out infinite',
          }}>
            // CYBERPUNK RED //
          </div>
          <div style={{
            width: 80, height: 1,
            background: 'linear-gradient(90deg, transparent, #00ffff, transparent)',
            margin: '1rem auto 0',
            animation: 'line-pulse 2.5s ease-in-out infinite',
          }} />
        </div>

        {/* Card */}
        <div className="cyber-card corner-tl" style={{
          padding: '2rem',
          borderRadius: 4,
          position: 'relative',
        }}>
          <div style={{
            fontFamily: 'Share Tech Mono, monospace',
            fontSize: '0.65rem',
            color: '#ffe600',
            marginBottom: '1.5rem',
            opacity: 0.7,
          }}>
            &gt; AUTENTICACIÓN REQUERIDA
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <span style={{
                fontFamily: 'Orbitron, sans-serif',
                fontSize: '0.6rem',
                letterSpacing: '0.15em',
                color: '#00ffff',
              }}>USUARIO</span>
              <input
                type="text"
                value={form.username}
                onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                autoComplete="username"
                required
                style={{
                  background: 'rgba(0,0,0,0.45)',
                  border: '1px solid rgba(0,255,255,0.3)',
                  color: '#f0f0ff',
                  padding: '0.6rem 0.9rem',
                  fontFamily: 'Share Tech Mono, monospace',
                  fontSize: '0.9rem',
                  outline: 'none',
                  width: '100%',
                  borderRadius: 2,
                  letterSpacing: '0.05em',
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                }}
                onFocus={e => {
                  e.target.style.borderColor = '#00ffff';
                  e.target.style.boxShadow = '0 0 8px #00ffff, 0 0 20px rgba(0,255,255,0.3)';
                }}
                onBlur={e => {
                  e.target.style.borderColor = 'rgba(0,255,255,0.3)';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <span style={{
                fontFamily: 'Orbitron, sans-serif',
                fontSize: '0.6rem',
                letterSpacing: '0.15em',
                color: '#00ffff',
              }}>CONTRASEÑA</span>
              <input
                type="password"
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                autoComplete="current-password"
                required
                style={{
                  background: 'rgba(0,0,0,0.45)',
                  border: '1px solid rgba(0,255,255,0.3)',
                  color: '#f0f0ff',
                  padding: '0.6rem 0.9rem',
                  fontFamily: 'Share Tech Mono, monospace',
                  fontSize: '0.9rem',
                  outline: 'none',
                  width: '100%',
                  borderRadius: 2,
                  letterSpacing: '0.1em',
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                }}
                onFocus={e => {
                  e.target.style.borderColor = '#00ffff';
                  e.target.style.boxShadow = '0 0 8px #00ffff, 0 0 20px rgba(0,255,255,0.3)';
                }}
                onBlur={e => {
                  e.target.style.borderColor = 'rgba(0,255,255,0.3)';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </label>

            {error && (
              <div style={{
                fontFamily: 'Share Tech Mono, monospace',
                fontSize: '0.72rem',
                color: '#ff006e',
                background: 'rgba(255,0,110,0.08)',
                border: '1px solid rgba(255,0,110,0.3)',
                padding: '0.5rem 0.75rem',
                borderRadius: 2,
              }}>
                ✗ {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="cyber-btn cyber-btn-pink"
              style={{ width: '100%', marginTop: '0.5rem' }}
            >
              <span>{loading ? 'CONECTANDO...' : 'ACCEDER'}</span>
            </button>
          </form>
        </div>

        <div style={{
          textAlign: 'center',
          marginTop: '1.5rem',
          fontFamily: 'Share Tech Mono, monospace',
          fontSize: '0.6rem',
          color: 'rgba(240,240,255,0.35)',
          letterSpacing: '0.1em',
        }}>
          NIGHT CITY // 2045 // SECURE CHANNEL
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;700;900&family=Share+Tech+Mono&display=swap');

        /* ── Logo glitch ── */
        .logo-glitch {
          animation: hack-glitch 7s infinite, neon-flicker 4s infinite;
          text-shadow: 0 0 10px #ff006e, 0 0 25px rgba(255,0,110,0.5), 0 0 55px rgba(255,0,110,0.2);
        }
        .logo-glitch::before,
        .logo-glitch::after {
          content: 'CPR';
          position: absolute;
          left: 0; right: 0;
          top: 0;
          font-family: inherit;
          font-size: inherit;
          font-weight: inherit;
          letter-spacing: inherit;
          text-align: center;
          pointer-events: none;
        }
        .logo-glitch::before {
          color: #00ffff;
          animation: glitch-before 7s infinite;
          clip-path: polygon(0 0, 100% 0, 100% 40%, 0 40%);
        }
        .logo-glitch::after {
          color: #ff006e;
          animation: glitch-after 7s infinite;
          clip-path: polygon(0 60%, 100% 60%, 100% 100%, 0 100%);
        }

        @keyframes hack-glitch {
          0%, 85%, 100% { transform: none; filter: none; }
          86%  { transform: translateX(-4px) skewX(-3deg); filter: brightness(1.3); }
          87%  { transform: translateX(4px) skewX(3deg); }
          88%  { transform: translateX(-2px); filter: brightness(0.7); }
          89%  { transform: none; }
          90%  { transform: translateX(3px); color: #ffe600; text-shadow: 0 0 10px #ffe600; }
          91%  { transform: none; color: #ff006e; text-shadow: 0 0 10px #ff006e, 0 0 25px rgba(255,0,110,0.5); }
          92%  { transform: translateX(-2px) scaleY(0.98); filter: brightness(1.5); }
          93%  { transform: none; filter: none; }
        }

        @keyframes glitch-before {
          0%, 85%, 100% { transform: none; opacity: 0; }
          86%  { transform: translateX(-6px); opacity: 0.8; }
          87%  { transform: translateX(6px); opacity: 0.6; }
          88%  { opacity: 0; }
          90%  { transform: translateX(-3px); opacity: 0.5; }
          92%  { opacity: 0; }
        }

        @keyframes glitch-after {
          0%, 85%, 100% { transform: none; opacity: 0; }
          86%  { transform: translateX(5px); opacity: 0.7; }
          87%  { transform: translateX(-5px); opacity: 0.5; }
          89%  { opacity: 0; }
          91%  { transform: translateX(3px); opacity: 0.6; }
          93%  { opacity: 0; }
        }

        @keyframes neon-flicker {
          0%, 18%, 20%, 52%, 54%, 100% { opacity: 1; }
          19%, 53%   { opacity: 0.35; }
        }

        @keyframes cyan-pulse {
          0%, 100% { opacity: 0.75; text-shadow: 0 0 8px #00ffff, 0 0 18px rgba(0,255,255,0.3); }
          50%       { opacity: 1;    text-shadow: 0 0 14px #00ffff, 0 0 35px rgba(0,255,255,0.6), 0 0 60px rgba(0,255,255,0.15); }
        }

        @keyframes line-pulse {
          0%, 100% { opacity: 0.4; width: 60px; }
          50%       { opacity: 1;   width: 100px; }
        }

        /* ── Card ── */
        .cyber-card {
          background: rgba(14,14,30,0.88);
          border: 1px solid rgba(0,255,255,0.18);
          backdrop-filter: blur(14px);
        }
        .cyber-card.corner-tl::before {
          content: '';
          position: absolute; top: 0; left: 0;
          width: 16px; height: 16px;
          border-top: 2px solid #00ffff;
          border-left: 2px solid #00ffff;
        }
        .cyber-card.corner-tl::after {
          content: '';
          position: absolute; bottom: 0; right: 0;
          width: 16px; height: 16px;
          border-bottom: 2px solid #ff006e;
          border-right: 2px solid #ff006e;
        }

        /* ── Button ── */
        .cyber-btn {
          font-family: 'Orbitron', sans-serif; font-size: 0.75rem; font-weight: 600;
          letter-spacing: 0.12em; text-transform: uppercase; padding: 0.65rem 1.4rem;
          border: 1px solid; cursor: pointer; position: relative; overflow: hidden;
          clip-path: polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%);
          transition: all 0.2s; background: transparent;
        }
        .cyber-btn::before { content: ''; position: absolute; inset: 0; opacity: 0; transition: opacity 0.2s; }
        .cyber-btn:hover::before { opacity: 1; }
        .cyber-btn:hover { color: #060610 !important; text-shadow: none !important; }
        .cyber-btn span { position: relative; z-index: 1; }
        .cyber-btn-pink { border-color: #ff006e; color: #ff006e; }
        .cyber-btn-pink::before { background: #ff006e; }
        .cyber-btn-pink:hover { box-shadow: 0 0 8px #ff006e, 0 0 20px rgba(255,0,110,0.4); }
      `}</style>
    </div>
  );
}
