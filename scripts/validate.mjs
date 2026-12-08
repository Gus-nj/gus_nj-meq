import fs from 'fs'; import path from 'path';
const dir = process.argv[2]; const ids = new Set(); let bad = 0;
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json'))) {
  let s; try { s = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { console.log('JSON ERROR', f, e.message); bad++; continue; }
  const err = m => { console.log(`  ✗ ${f}: ${m}`); bad++; };
  const mins = s.sections.reduce((a, x) => a + x.minutes, 0);
  const objs = new Set(); let pts = 0, nq = 0;
  if (!['clinical','community','non-medical'].includes(s.category)) err('category');
  s.sections.forEach((sec, i) => {
    if (ids.has(sec.id)) err('dup section id ' + sec.id); ids.add(sec.id);
    if (sec.kind === 'handout') { if (sec.questions.length) err('handout has questions'); if (!s.sections[i+1]?.paper) err('handout not followed by paper section'); }
    if (sec.paper && !/fictional/i.test(sec.paper.journal + sec.paper.authors)) err('paper not labelled fictional');
    for (const q of sec.questions) {
      nq++; pts += q.points; objs.add(q.objective);
      if (ids.has(q.id)) err('dup q id ' + q.id); ids.add(q.id);
      const r = q.rubric.reduce((a, b) => a + b.points, 0); if (r !== q.points) err(`${q.id} rubric ${r}≠${q.points}`);
      for (const k of ['prompt','modelAnswer']) if (!q[k]?.trim()) err(q.id + ' missing ' + k);
      if (!q.keywords?.length) err(q.id + ' no keywords');
      if (![1,2,3,4,5,6,7].includes(q.objective)) err(q.id + ' objective');
    }
  });
  if (mins !== 95) err('minutes ' + mins);
  if (objs.size !== 7) err('objectives covered ' + [...objs]);
  if (s.sections.filter(x => x.kind === 'handout').length !== 1) err('handout count');
  console.log(`${f}: ${s.sections.length} sections, ${nq} q, ${pts} pts, ${mins} min, objs ${[...objs].sort().join('')}`);
}
console.log(bad ? `${bad} problems` : 'ALL OK'); process.exit(bad ? 1 : 0);
