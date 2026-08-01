export async function register() {
  // Skip during `next build` (phase-production-build); only run on a live server.
  if (
    process.env.NEXT_RUNTIME === 'nodejs' &&
    process.env.NEXT_PHASE !== 'phase-production-build'
  ) {
    const { runStartupMigrations } = await import('./lib/db/startup');
    runStartupMigrations();
    const { startScheduler } = await import('./lib/scheduler');
    startScheduler();
  }
}
