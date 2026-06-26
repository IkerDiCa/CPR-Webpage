import { useState, useRef } from 'react';

export default function AdminEditor({ slug, initialContent, onSaved }) {
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState(initialContent || '');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();

  async function handleSave() {
    setSaving(true);
    setMsg('');
    try {
      const res = await fetch('/api/save-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, content }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      setMsg('✓ Guardado');
      onSaved?.(content);
    } catch (e) {
      setMsg('✗ ' + e.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload-image', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      // Insert markdown image at cursor / end
      const mdImg = `\n![${file.name}](${data.url})\n`;
      setContent(c => c + mdImg);
      setMsg(`✓ Imagen subida: ${data.url}`);
    } catch (e) {
      setMsg('✗ ' + e.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  return (
    <div style={{ marginBottom: '1rem' }}>
      {/* Toggle button */}
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          background: 'none',
          border: '1px solid rgba(255,0,110,0.4)',
          color: 'rgba(255,0,110,0.8)',
          padding: '0.3rem 0.8rem',
          fontFamily: 'Orbitron, sans-serif',
          fontSize: '0.58rem',
          letterSpacing: '0.12em',
          cursor: 'pointer',
          borderRadius: 2,
          transition: 'all 0.2s',
          marginBottom: open ? '1rem' : 0,
        }}
        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,0,110,0.1)'; e.currentTarget.style.boxShadow = '0 0 8px rgba(255,0,110,0.3)'; }}
        onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
      >
        {open ? '✕ CERRAR EDITOR' : '✎ EDITAR PÁGINA'}
      </button>

      {open && (
        <div style={{
          background: 'rgba(8,8,20,0.95)',
          border: '1px solid rgba(255,0,110,0.3)',
          borderRadius: 4,
          padding: '1.25rem',
          boxShadow: '0 0 20px rgba(255,0,110,0.1)',
        }}>
          <div style={{
            fontFamily: 'Orbitron, sans-serif',
            fontSize: '0.6rem',
            color: 'var(--neon-pink)',
            letterSpacing: '0.15em',
            marginBottom: '0.75rem',
          }}>
            EDITOR // {slug}
          </div>

          {/* Toolbar */}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
            {[
              { label: 'H1', insert: '\n# ' },
              { label: 'H2', insert: '\n## ' },
              { label: 'H3', insert: '\n### ' },
              { label: 'Bold', insert: '****', offset: 2 },
              { label: 'Italic', insert: '**', offset: 1 },
              { label: 'Lista', insert: '\n- ' },
              { label: 'Tabla', insert: '\n| Col1 | Col2 |\n|------|------|\n| val  | val  |\n' },
              { label: 'HR', insert: '\n---\n' },
            ].map(({ label, insert }) => (
              <button key={label} onClick={() => setContent(c => c + insert)}
                style={{
                  background: 'rgba(0,255,255,0.07)',
                  border: '1px solid rgba(0,255,255,0.2)',
                  color: 'var(--neon-cyan)',
                  padding: '0.2rem 0.6rem',
                  fontFamily: 'Share Tech Mono, monospace',
                  fontSize: '0.7rem',
                  cursor: 'pointer',
                  borderRadius: 2,
                }}>
                {label}
              </button>
            ))}
            {/* Image upload */}
            <button onClick={() => fileRef.current?.click()}
              disabled={uploading}
              style={{
                background: 'rgba(255,230,0,0.07)',
                border: '1px solid rgba(255,230,0,0.2)',
                color: 'var(--neon-yellow)',
                padding: '0.2rem 0.6rem',
                fontFamily: 'Share Tech Mono, monospace',
                fontSize: '0.7rem',
                cursor: 'pointer',
                borderRadius: 2,
              }}>
              {uploading ? '...' : '📎 Imagen'}
            </button>
            <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleUpload} />
          </div>

          {/* Textarea */}
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            spellCheck={false}
            style={{
              width: '100%',
              minHeight: 360,
              background: 'rgba(0,0,0,0.5)',
              border: '1px solid rgba(0,255,255,0.2)',
              color: '#c8d8e8',
              fontFamily: 'Share Tech Mono, monospace',
              fontSize: '0.85rem',
              lineHeight: 1.6,
              padding: '0.85rem',
              resize: 'vertical',
              outline: 'none',
              borderRadius: 2,
              boxSizing: 'border-box',
            }}
            onFocus={e => { e.target.style.borderColor = 'var(--neon-cyan)'; e.target.style.boxShadow = '0 0 8px rgba(0,255,255,0.2)'; }}
            onBlur={e => { e.target.style.borderColor = 'rgba(0,255,255,0.2)'; e.target.style.boxShadow = 'none'; }}
          />

          {/* Footer */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.75rem' }}>
            <button onClick={handleSave} disabled={saving}
              style={{
                background: saving ? 'rgba(255,0,110,0.1)' : 'var(--neon-pink)',
                border: 'none',
                color: saving ? 'var(--neon-pink)' : '#080810',
                padding: '0.5rem 1.5rem',
                fontFamily: 'Orbitron, sans-serif',
                fontSize: '0.65rem',
                letterSpacing: '0.12em',
                fontWeight: 700,
                cursor: saving ? 'default' : 'pointer',
                borderRadius: 2,
                transition: 'all 0.2s',
                clipPath: 'polygon(6px 0%, 100% 0%, calc(100% - 6px) 100%, 0% 100%)',
              }}>
              {saving ? 'GUARDANDO...' : 'GUARDAR'}
            </button>
            {msg && (
              <span style={{
                fontFamily: 'Share Tech Mono, monospace',
                fontSize: '0.7rem',
                color: msg.startsWith('✓') ? 'var(--neon-green, #00ff9d)' : 'var(--neon-pink)',
              }}>
                {msg}
              </span>
            )}
            <span style={{
              fontFamily: 'Share Tech Mono, monospace',
              fontSize: '0.6rem',
              color: 'var(--text-4)',
              marginLeft: 'auto',
            }}>
              Markdown soportado
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
