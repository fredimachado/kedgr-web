// Scroll reveals: marks each [data-reveal] element `revealed` as it scrolls into view, and the CSS
// in global.css animates it. Does nothing unless BaseLayout set `motion` on <html>, so with reduced
// motion, or before this runs, nothing is hidden.

/** Elements that enter the view together start this far apart, top to bottom, then left to right. */
const BATCH_STEP_MS = 90;
/** The longest wait a batch gives its last element. */
const BATCH_MAX_MS = 540;

if (document.documentElement.classList.contains('motion')) {
  const observer = new IntersectionObserver(
    (entries) => {
      const entering = entries
        .filter((e) => e.isIntersecting)
        .sort(
          (a, b) =>
            a.boundingClientRect.top - b.boundingClientRect.top ||
            a.boundingClientRect.left - b.boundingClientRect.left,
        );
      entering.forEach((entry, k) => {
        const el = entry.target as HTMLElement;
        el.style.setProperty('--reveal-delay', `${Math.min(k * BATCH_STEP_MS, BATCH_MAX_MS)}ms`);
        el.classList.add('revealed');
        observer.unobserve(el);
      });
      // Content already scrolled past (a reload partway down, a link to an anchor) is shown as it
      // is: only what comes up from below animates.
      for (const entry of entries) {
        if (!entry.isIntersecting && entry.boundingClientRect.bottom <= 0) {
          entry.target.classList.add('revealed', 'reveal-instant');
          observer.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -10% 0px' },
  );

  for (const el of document.querySelectorAll<HTMLElement>('[data-reveal]')) {
    if (el.dataset.reveal === 'group') {
      [...el.children].forEach((child, i) =>
        (child as HTMLElement).style.setProperty('--i', `${i}`),
      );
    }
    observer.observe(el);
  }
}
