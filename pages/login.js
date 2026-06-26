import { useState } from 'react';
import { useRouter } from 'next/router';
import { getSessionUser } from '../lib/auth';

export async function getServerSideProps({ req }) {
  const user = getSessionUser(req);
  if (user) return { redirect: { destination: '/wiki', permanent: false } };
  return { props: {} };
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
      background: 'linear-gradient(135deg, #080810 0%, #0d0520 50%, #080810 100%)',
      padding: '2rem',
      position: 'relative',
    }}>
      {/* Scanlines */}
      <div style={{
        position: 'fixed', inset: 0,
        background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,255,255,0.015) 2px, rgba(0,255,255,0.015) 4px)',
        pointerEvents: 'none',
      }} />

      <div style={{
        width: '100%', maxWidth: 420,
        position: 'relative', zIndex: 1,
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div style={{
            fontFamily: 'Orbitron, sans-serif',
            fontSize: '2.5rem',
            fontWeight: 900,
            color: 'var(--neon-pink)',
            textShadow: 'var(--glow-pink)',
            letterSpacing: '0.2em',
            lineHeight: 1,
          }}>
            CPR
          </div>
          <div style={{
            fontFamily: 'Orbitron, sans-serif',
            fontSize: '0.7rem',
            color: 'var(--neon-cyan)',
            textShadow: 'var(--glow-cyan)',
            letterSpacing: '0.5em',
            marginTop: '0.35rem',
          }}>
            // CYBERPUNK RED //
          </div>
          <div style={{
            width: 80, height: 1,
            background: 'linear-gradient(90deg, transparent, var(--neon-cyan), transparent)',
            margin: '1rem auto 0',
          }} />
        </div>

        {/* Card */}
        <div className="cyber-card corner-tl" style={{
          padding: '2rem 2rem 2rem',
          borderRadius: 4,
          position: 'relative',
        }}>
          <div style={{
            fontFamily: 'Share Tech Mono, monospace',
            fontSize: '0.65rem',
            color: 'var(--neon-yellow)',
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
                color: 'var(--neon-cyan)',
              }}>USUARIO</span>
              <input
                type="text"
                value={form.username}
                onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                autoComplete="username"
                required
                style={{
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-input)',
                  color: 'var(--text-1)',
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
                  e.target.style.borderColor = 'var(--neon-cyan)';
                  e.target.style.boxShadow = 'var(--glow-cyan)';
                }}
                onBlur={e => {
                  e.target.style.borderColor = 'var(--border-input)';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <span style={{
                fontFamily: 'Orbitron, sans-serif',
                fontSize: '0.6rem',
                letterSpacing: '0.15em',
                color: 'var(--neon-cyan)',
              }}>CONTRASEÑA</span>
              <input
                type="password"
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                autoComplete="current-password"
                required
                style={{
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-input)',
                  color: 'var(--text-1)',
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
                  e.target.style.borderColor = 'var(--neon-cyan)';
                  e.target.style.boxShadow = 'var(--glow-cyan)';
                }}
                onBlur={e => {
                  e.target.style.borderColor = 'var(--border-input)';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </label>

            {error && (
              <div style={{
                fontFamily: 'Share Tech Mono, monospace',
                fontSize: '0.72rem',
                color: 'var(--neon-pink)',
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
          color: 'var(--text-4)',
          letterSpacing: '0.1em',
        }}>
          NIGHT CITY // 2045 // SECURE CHANNEL
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;700;900&family=Rajdhani:wght@300;400;500;600;700&family=Share+Tech+Mono&display=swap');
        :root {
          --bg-base: #080810; --bg-card: rgba(20,20,40,0.85); --bg-input: rgba(0,0,0,0.45);
          --border-card: rgba(0,255,255,0.15); --border-input: rgba(0,255,255,0.3);
          --text-1: #f0f0ff; --text-4: rgba(240,240,255,0.42);
          --neon-pink: #ff006e; --neon-cyan: #00ffff; --neon-yellow: #ffe600;
          --glow-pink: 0 0 8px #ff006e, 0 0 20px rgba(255,0,110,0.4);
          --glow-cyan: 0 0 8px #00ffff, 0 0 20px rgba(0,255,255,0.4);
          --glow-yellow: 0 0 8px #ffe600, 0 0 20px rgba(255,230,0,0.4);
        }
        .cyber-card { background: var(--bg-card); border: 1px solid var(--border-card); backdrop-filter: blur(12px); }
        .cyber-card.corner-tl::before { content: ''; position: absolute; top: 0; left: 0; width: 14px; height: 14px; border-top: 2px solid var(--neon-cyan); border-left: 2px solid var(--neon-cyan); }
        .cyber-card.corner-tl::after  { content: ''; position: absolute; bottom: 0; right: 0; width: 14px; height: 14px; border-bottom: 2px solid var(--neon-pink); border-right: 2px solid var(--neon-pink); }
        .cyber-btn {
          font-family: 'Orbitron', sans-serif; font-size: 0.75rem; font-weight: 600;
          letter-spacing: 0.12em; text-transform: uppercase; padding: 0.65rem 1.4rem;
          border: 1px solid; cursor: pointer; position: relative; overflow: hidden;
          clip-path: polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%);
          transition: all 0.2s; background: transparent;
        }
        .cyber-btn::before { content: ''; position: absolute; inset: 0; opacity: 0; transition: opacity 0.2s; }
        .cyber-btn:hover::before { opacity: 1; }
        .cyber-btn:hover { color: var(--bg-base) !important; text-shadow: none !important; }
        .cyber-btn span { position: relative; z-index: 1; }
        .cyber-btn-pink { border-color: var(--neon-pink); color: var(--neon-pink); }
        .cyber-btn-pink::before { background: var(--neon-pink); }
        .cyber-btn-pink:hover { box-shadow: var(--glow-pink); }
      `}</style>
    </div>
  );
}
