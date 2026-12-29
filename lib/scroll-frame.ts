// The page's one scroll loop: every scroll-linked effect runs in the same animation frame, and only
// while the page scrolls or changes size.
const jobs = new Set<() => void>();
let frame = 0;

function run() {
  frame = 0;
  jobs.forEach((job) => job());
}

function request() {
  if (!frame) frame = requestAnimationFrame(run);
}

/** Runs `job` now, and once per frame while the page scrolls or resizes. Returns its cleanup. */
export function onScrollFrame(job: () => void): () => void {
  if (jobs.size === 0) {
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
  }
  jobs.add(job);
  job();
  return () => {
    jobs.delete(job);
    if (jobs.size > 0) return;
    window.removeEventListener('scroll', request);
    window.removeEventListener('resize', request);
    cancelAnimationFrame(frame);
    frame = 0;
  };
}
