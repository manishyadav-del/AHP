// Initialize the backend on server startup.
// Runs once when the Next.js server starts (Node.js runtime only).
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    try {
      // Start backend event listeners / scheduled jobs
      const { register: backendRegister } = await import('@/core/listeners');
      if (typeof backendRegister === 'function') {
        await backendRegister();
      }
      console.log('[Instrumentation] Backend listeners initialized successfully');
    } catch (err) {
      console.error('[Instrumentation] Failed to initialize backend listeners:', err);
    }
  }
}

export async function deregister() {
  // Cleanup if needed
}
