import { formatCount } from '../builders';

function animateCount(el: HTMLElement, target: number, duration = 2500) {
  const start = performance.now();
  function tick(now: number) {
    const t = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - t, 3);
    el.textContent = formatCount(Math.round(ease * target), target);
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// Zeroed spans that have not scrolled into view yet.
const waiting = new Set<HTMLElement>();

const badgeObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target as HTMLElement;
      badgeObserver.unobserve(el);
      waiting.delete(el);
      animateCount(el, Number(el.dataset.badgeRaw));
    });
  },
  { threshold: 0.5 },
);

// The counts are in the markup already (written at build time); this zeroes
// each one and counts it back up the first time it scrolls into view.
export function animateBadges(root?: HTMLElement | null) {
  // A language switch or a modal refill replaces innerHTML: stop watching the
  // spans that detached. Spans still on the page keep waiting, so filling the
  // modal never strands a card badge at zero.
  for (const el of waiting) {
    if (el.isConnected) continue;
    badgeObserver.unobserve(el);
    waiting.delete(el);
  }
  (root || document).querySelectorAll<HTMLElement>('.badge-count[data-badge-raw]').forEach((el) => {
    el.textContent = formatCount(0, Number(el.dataset.badgeRaw));
    waiting.add(el);
    badgeObserver.observe(el);
  });
}
