/**
 * Tiny scroll-reveal helper. Adds .is-in to [data-reveal], [data-strike] and .final
 * once they enter the viewport. Without JS (or with reduced motion) everything is visible.
 */
const targets = document.querySelectorAll<HTMLElement>('[data-reveal], [data-strike], .final');
const reduced =
  window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('shot');

if (reduced || !('IntersectionObserver' in window)) {
  targets.forEach((el) => el.classList.add('is-in'));
} else {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0.12 },
  );
  targets.forEach((el) => io.observe(el));
}
