/**
 * Feature flags for temporarily hiding sections of the site.
 *
 * Nothing is deleted — the pages, components and API routes all still exist and
 * keep compiling. A disabled section is simply unreachable: its entry points are
 * not rendered, and the middleware redirects its routes to the home page so a
 * typed or bookmarked URL does not expose it either.
 *
 * To bring the section back, flip the flag below to `true`. That is the only
 * change required.
 */

/** Registration, login and booking — hidden temporarily. */
export const AUTH_AND_BOOKING_ENABLED = false;

/**
 * Route prefixes gated by the flag above.
 *
 * `/profile` is included because it is only reachable once signed in, and
 * `/test-takers/booking` because booking requires an account.
 */
export const AUTH_AND_BOOKING_ROUTES = [
  "/sign-in",
  "/sign-up",
  "/forgot-password",
  "/activate-account",
  "/profile",
  "/test-takers/booking",
];

/** True when `path` belongs to a section that is currently switched off. */
export function isHiddenRoute(path: string): boolean {
  if (AUTH_AND_BOOKING_ENABLED) return false;
  return AUTH_AND_BOOKING_ROUTES.some(
    (route) => path === route || path.startsWith(`${route}/`)
  );
}
