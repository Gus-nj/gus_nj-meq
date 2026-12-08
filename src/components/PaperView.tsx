import type { PaperAbstract } from '../types';

export function PaperView({ paper }: { paper: PaperAbstract }) {
  return (
    <article className="paper" aria-label="เอกสาร print-out: abstract งานวิจัย">
      <div className="paper-flag">Fictional – for practice only · งานวิจัยสมมติ ไม่ใช่งานวิจัยจริง</div>
      <h3 className="paper-title">{paper.title}</h3>
      <p className="paper-meta">
        {paper.authors}
        <br />
        <em>{paper.journal}</em>
      </p>
      {paper.sections.map((s) => (
        <p key={s.heading} className="paper-sec">
          <strong>{s.heading}:</strong> {s.text}
        </p>
      ))}
      {paper.footnote && <p className="paper-foot">{paper.footnote}</p>}
    </article>
  );
}
