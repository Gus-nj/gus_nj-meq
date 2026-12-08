/** Normalise for loose matching: lowercase, unify quotes/dashes, collapse spaces. */
function norm(s: string) {
  return s
    .toLowerCase()
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[–—−]/g, '-')
    .replace(/\s+/g, ' ');
}

export function keywordHits(answer: string, keywords: string[]) {
  const a = norm(answer);
  return keywords.map((k) => ({ keyword: k, found: a.includes(norm(k)) }));
}

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Split text into segments, flagging keyword matches for <mark>. */
export function highlightSegments(text: string, keywords: string[]) {
  const ks = keywords.filter((k) => k.trim()).sort((a, b) => b.length - a.length);
  if (!ks.length || !text) return [{ text, hit: false }];
  const re = new RegExp(`(${ks.map(escapeRe).join('|')})`, 'gi');
  return text
    .split(re)
    .filter((p) => p !== '')
    .map((p) => ({ text: p, hit: ks.some((k) => k.toLowerCase() === p.toLowerCase()) }));
}
