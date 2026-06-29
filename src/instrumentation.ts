// Initialize the Global Backend SDK on server startup
// This runs once when the Next.js server starts
export async function register() {
  // Only initialize on Node.js server runtime, avoiding Edge runtime bundle issues
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    try {
      const { initSDK } = await import('@/lib/global-backend');
      await initSDK();
      console.log('[Instrumentation] Global Backend SDK initialized successfully');
    } catch (err) {
      console.error('[Instrumentation] Failed to initialize Global Backend SDK:', err);
    }
  }
}

export async function deregister() {
  // Cleanup if needed
}
