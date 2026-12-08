import { Fragment, type ReactNode } from 'react';

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : <Fragment key={i}>{part}</Fragment>,
  );
}

/** Renders **bold**, line breaks, blank-line paragraphs and "- " bullets. */
export function RichText({ text, className }: { text: string; className?: string }) {
  const blocks = text.split(/\n{2,}/);
  return (
    <div className={['rich', className].filter(Boolean).join(' ')}>
      {blocks.map((block, bi) => {
        const lines = block.split('\n');
        const out: ReactNode[] = [];
        let bullets: string[] = [];
        let para: string[] = [];
        const flushPara = () => {
          if (para.length)
            out.push(
              <p key={`p${out.length}`}>
                {para.map((l, i) => (
                  <Fragment key={i}>
                    {i > 0 && <br />}
                    {inline(l)}
                  </Fragment>
                ))}
              </p>,
            );
          para = [];
        };
        const flushBullets = () => {
          if (bullets.length)
            out.push(
              <ul key={`u${out.length}`}>
                {bullets.map((b, i) => (
                  <li key={i}>{inline(b)}</li>
                ))}
              </ul>,
            );
          bullets = [];
        };
        for (const l of lines) {
          if (/^\s*[-•]\s+/.test(l)) {
            flushPara();
            bullets.push(l.replace(/^\s*[-•]\s+/, ''));
          } else {
            flushBullets();
            para.push(l);
          }
        }
        flushPara();
        flushBullets();
        return <Fragment key={bi}>{out}</Fragment>;
      })}
    </div>
  );
}
