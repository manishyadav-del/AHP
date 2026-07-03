// src/middleware.ts
// Delegates all middleware logic to the shared proxy module (src/proxy.js)
// which handles: CORS, admin auth guard, maintenance mode, and redirect resolution.
export { proxy as middleware, config } from "./proxy";
