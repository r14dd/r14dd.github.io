// Section-heading typewriter effect, shared by the language switcher and the
// section-reveal observers (the `typed` set stops double-typing an h2).
import { prefersReducedMotion } from './motion';

export const typed = new WeakSet<Element>();

// In-flight typers, so printing can complete them instantly: a heading caught
// mid-type would otherwise print truncated ("Ex" for "Experience").
const active = new Set<() => void>();

let printing = false;

export const typeH2 = (h2: Element) => {
  // While the print dialog is open the page keeps running: a section revealed
  // by the print relayout must keep its full heading, not start typing.
  if (prefersReducedMotion || printing) return;
  const textNode = Array.from(h2.childNodes).find(
    (n): n is Text => n instanceof Text && !!n.textContent?.trim(),
  );
  if (!textNode) return;
  // A heading revealed mid-morph must type its real text, not the scramble.
  finishMorph?.();
  const text = textNode.textContent ?? '';
  const len = text.length;
  const perChar = 400 / len;
  let i = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  textNode.textContent = '';
  const finish = () => {
    clearTimeout(timer);
    textNode.textContent = text;
    active.delete(finish);
  };
  active.add(finish);
  const step = () => {
    textNode.textContent = text.slice(0, ++i);
    if (i < len) timer = setTimeout(step, perChar);
    else active.delete(finish);
  };
  step();
};

export const finishTyping = () => {
  for (const f of [...active]) f();
};

window.addEventListener('beforeprint', () => {
  printing = true;
  finishTyping();
});
window.addEventListener('afterprint', () => {
  printing = false;
});

// Language-switch script morph: every letter on screen decodes through the old
// language's alphabet, then the new one's, before settling on its real glyph.
// It writes text nodes only (never innerHTML), so links, icons and listeners
// stay put, and only what is in the viewport moves: off-screen text is already
// final. Spaces, digits and punctuation hold still so lines don't jump around.
const ALPHABETS: Record<string, string> = {
  en: 'abcdefghijklmnopqrstuvwxyz',
  ru: 'абвгдежзийклмнопрстуфхцчшщъыьэюя',
  az: 'abcçdeəfgğhxıijkqlmnoöprsştuüvyz',
};
const LETTER = /\p{L}/u;
const MORPH_TICK_MS = 35;
const MORPH_MAX_NODES = 300;
let finishMorph: (() => void) | null = null;

export const morphScript = (from: string, to: string) => {
  finishMorph?.();
  if (prefersReducedMotion || printing) return;
  const src = ALPHABETS[from] ?? ALPHABETS.en;
  const dst = ALPHABETS[to] ?? ALPHABETS.en;
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  // chars is split by code point, so an emoji is one entry, never two halves.
  type Job = { node: Text; final: string; chars: string[]; settle: number[]; written: string };
  const jobs: Job[] = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(n) {
      const p = n.parentElement;
      if (!p || !n.textContent?.trim()) return NodeFilter.FILTER_REJECT;
      const r = p.getBoundingClientRect();
      if (r.width === 0 || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw)
        return NodeFilter.FILTER_REJECT;
      if (p.closest('script, style, noscript, textarea, svg')) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  while (jobs.length < MORPH_MAX_NODES && walker.nextNode()) {
    const node = walker.currentNode as Text;
    const final = node.data;
    const chars = Array.from(final);
    const n = Math.max(chars.length, 1);
    // Left-to-right sweep with jitter, everything settled by ~600ms.
    const settle = chars.map((c, i) =>
      LETTER.test(c) ? 80 + (i / n) * 380 + Math.random() * 140 : -1,
    );
    if (settle.every((s) => s < 0)) continue;
    jobs.push({ node, final, chars, settle, written: final });
  }
  if (!jobs.length) return;

  const glyph = (pool: string, upper: boolean) => {
    const c = pool[(Math.random() * pool.length) | 0];
    return upper ? c.toUpperCase() : c;
  };
  const start = performance.now();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const finish = () => {
    clearTimeout(timer);
    active.delete(finish);
    if (finishMorph === finish) finishMorph = null;
    // A node someone else rewrote since our last frame (badges, spotify) is
    // theirs now; only restore the ones still showing our scramble.
    for (const j of jobs) if (j.node.data === j.written) j.node.data = j.final;
  };
  const tick = () => {
    const t = performance.now() - start;
    let pending = false;
    for (const j of jobs) {
      if (j.node.data !== j.written) continue;
      let s = '';
      for (let i = 0; i < j.chars.length; i++) {
        const c = j.chars[i];
        const at = j.settle[i];
        if (at < 0 || t >= at) {
          s += c;
        } else {
          pending = true;
          s += glyph(t < at / 2 ? src : dst, c !== c.toLowerCase());
        }
      }
      j.node.data = j.written = s;
    }
    if (pending) timer = setTimeout(tick, MORPH_TICK_MS);
    else finish();
  };
  active.add(finish);
  finishMorph = finish;
  tick();
};
