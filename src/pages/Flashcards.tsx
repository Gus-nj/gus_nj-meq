import { useEffect, useMemo, useRef, useState } from 'react';
import { flashcards } from '../data/flashcards';
import { useStored } from '../lib/storage';
import { objectiveIds, objectives } from '../lib/objectives';
import { RichText } from '../components/RichText';
import type { ObjectiveId } from '../types';

type Mark = 'known' | 'again';

function shuffled<T>(xs: T[], seed: number): T[] {
  const a = [...xs];
  let s = seed || 1;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function Flashcards() {
  const [objs, setObjs] = useStored<ObjectiveId[]>('flash.objs', []);
  const [only, setOnly] = useStored<'all' | 'todo'>('flash.only', 'all');
  const [reverse, setReverse] = useStored<boolean>('flash.reverse', false);
  const [seed, setSeed] = useStored<number>('flash.seed', 0);
  const [marks, setMarks] = useStored<Record<string, Mark>>('flash.marks', {});
  const [index, setIndex] = useStored<number>('flash.index', 0);
  const [flipped, setFlipped] = useState(false);
  const touchX = useRef<number | null>(null);

  const deck = useMemo(() => {
    const base = flashcards.filter((c) => (objs.length === 0 || objs.includes(c.obj)) && (only === 'all' || marks[c.id] !== 'known'));
    return seed ? shuffled(base, seed) : base;
    // marks only matter for the "todo" filter; recompute lazily so the current card doesn't vanish on marking
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [objs, only, seed]);

  const i = Math.min(index, Math.max(0, deck.length - 1));
  const card = deck[i];
  const known = flashcards.filter((c) => (objs.length === 0 || objs.includes(c.obj)) && marks[c.id] === 'known').length;
  const scopeTotal = flashcards.filter((c) => objs.length === 0 || objs.includes(c.obj)).length;

  const go = (n: number) => {
    setFlipped(false);
    setIndex(Math.max(0, Math.min(deck.length - 1, n)));
  };
  const mark = (m: Mark) => {
    if (!card) return;
    setMarks((x) => ({ ...x, [card.id]: m }));
    if (i < deck.length - 1) go(i + 1);
    else setFlipped(false);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, select')) return;
      if (e.key === ' ' || e.key === 'Enter') {
        if (t.closest('button, a, [role="switch"]') && !t.closest('.flash')) return;
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') go(i + 1);
      else if (e.key === 'ArrowLeft') go(i - 1);
      else if (e.key === '1') mark('again');
      else if (e.key === '2') mark('known');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const toggleObj = (o: ObjectiveId) => {
    setObjs((x) => (x.includes(o) ? x.filter((y) => y !== o) : [...x, o]));
    go(0);
  };

  const front = card ? (reverse ? card.back : card.front) : '';
  const back = card ? (reverse ? card.front : card.back) : '';

  return (
    <main className="page" id="main">
      <p className="eyebrow">ทบทวนด้วย keyword</p>
      <h1>Flashcards</h1>
      <p className="lede">
        {flashcards.length} การ์ดครอบคลุมทั้ง 7 objectives แตะการ์ดหรือกด Space เพื่อพลิก กด “จำได้แล้ว” หรือ “ยังไม่แม่น” แล้วไปการ์ดถัดไป ปัดซ้าย/ขวาบน iPad ได้
      </p>

      <div className="filters">
        <fieldset className="chips">
          <legend className="eyebrow">Objective (ไม่เลือก = ทั้งหมด)</legend>
          {objectiveIds.map((o) => (
            <label key={o} className={`chip ${objs.includes(o) ? 'on' : ''}`}>
              <input type="checkbox" checked={objs.includes(o)} onChange={() => toggleObj(o)} />
              {o} · {objectives[o].short}
            </label>
          ))}
        </fieldset>
        <div className="filter-row">
          <label className="switch">
            <input type="checkbox" role="switch" checked={only === 'todo'} onChange={(e) => { setOnly(e.target.checked ? 'todo' : 'all'); go(0); }} />
            <span>เฉพาะที่ยังจำไม่ได้</span>
          </label>
          <label className="switch">
            <input type="checkbox" role="switch" checked={reverse} onChange={(e) => { setReverse(e.target.checked); setFlipped(false); }} />
            <span>กลับด้าน (ดูความหมาย → นึก keyword)</span>
          </label>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setSeed(seed ? 0 : Math.floor(Math.random() * 2e9) + 1); go(0); }}>
            {seed ? 'เรียงตามหมวด' : 'สับการ์ด'}
          </button>
          <span className="muted small">
            จำได้แล้ว {known}/{scopeTotal}
          </span>
        </div>
        <div className="flash-progress" aria-hidden="true">
          <span style={{ width: `${scopeTotal ? (known / scopeTotal) * 100 : 0}%` }} />
        </div>
      </div>

      {!card ? (
        <div className="empty">
          <p>{only === 'todo' ? 'จำได้ครบทุกการ์ดในหมวดนี้แล้ว 🎉' : 'ไม่มีการ์ดในตัวกรองนี้'}</p>
          {only === 'todo' && (
            <button type="button" className="btn btn-secondary" onClick={() => setOnly('all')}>
              ดูทุกการ์ด
            </button>
          )}
        </div>
      ) : (
        <section className="flash" aria-label="การ์ด">
          <p className="flash-count" aria-live="polite">
            การ์ด {i + 1} / {deck.length}
            {marks[card.id] && <span className={`flash-mark ${marks[card.id]}`}>{marks[card.id] === 'known' ? '✓ จำได้' : '↻ ยังไม่แม่น'}</span>}
          </p>
          <div
            role="button"
            tabIndex={0}
            className={`flash-card ${flipped ? 'flipped' : ''}`}
            onClick={() => setFlipped((f) => !f)}
            aria-pressed={flipped}
            aria-roledescription="flashcard"
            onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (touchX.current === null) return;
              const dx = e.changedTouches[0].clientX - touchX.current;
              touchX.current = null;
              if (Math.abs(dx) > 60) {
                e.preventDefault();
                go(dx < 0 ? i + 1 : i - 1);
              }
            }}
          >
            <div className="flash-inner">
              <div className="flash-face flash-front" aria-hidden={flipped}>
                <span className="obj-tag">Obj {card.obj}</span>
                {reverse ? <RichText text={front} className="flash-text flash-text-sm" /> : <span className="flash-text">{front}</span>}
                <span className="flash-hint">แตะเพื่อพลิก</span>
              </div>
              <div className="flash-face flash-back" aria-hidden={!flipped}>
                <span className="obj-tag">Obj {card.obj}</span>
                {reverse ? <span className="flash-text">{back}</span> : <RichText text={back} className="flash-text flash-text-sm" />}
              </div>
            </div>
          </div>

          <div className="flash-actions">
            <button type="button" className="btn btn-ghost" onClick={() => go(i - 1)} disabled={i === 0} aria-label="การ์ดก่อนหน้า">
              ←
            </button>
            <button type="button" className="btn btn-again" onClick={() => mark('again')}>
              ยังไม่แม่น <kbd>1</kbd>
            </button>
            <button type="button" className="btn btn-known" onClick={() => mark('known')}>
              จำได้แล้ว <kbd>2</kbd>
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => go(i + 1)} disabled={i >= deck.length - 1} aria-label="การ์ดถัดไป">
              →
            </button>
          </div>
          <p className="small muted flash-keys">คีย์บอร์ด: Space พลิก · ← → เลื่อน · 1 ยังไม่แม่น · 2 จำได้แล้ว</p>
        </section>
      )}

      <p className="small">
        <button
          type="button"
          className="linklike"
          onClick={() => {
            if (window.confirm('ล้างสถานะ “จำได้/ยังไม่แม่น” ของการ์ดทั้งหมด?')) {
              setMarks({});
              go(0);
            }
          }}
        >
          ล้างความคืบหน้าการ์ดทั้งหมด
        </button>
      </p>
    </main>
  );
}
