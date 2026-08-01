export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { runStartupMigrations } = await import('./lib/db/startup');
    runStartupMigrations();
    const { startScheduler } = await import('./lib/scheduler');
    startScheduler();
  }
}
