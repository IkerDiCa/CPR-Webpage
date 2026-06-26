import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';

export default function WikiContent({ content }) {
  if (!content) {
    return (
      <div style={{
        fontFamily: 'Share Tech Mono, monospace',
        fontSize: '0.8rem',
        color: 'var(--text-4)',
        padding: '2rem',
        textAlign: 'center',
        border: '1px dashed rgba(0,255,255,0.15)',
        borderRadius: 4,
      }}>
        &gt; SIN CONTENIDO // El admin puede añadir contenido con el editor
      </div>
    );
  }

  return (
    <div className="wiki-body">
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
