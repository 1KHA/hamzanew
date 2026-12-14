"use client"
import { SessionProvider } from "next-auth/react";
import { AUTH_AND_BOOKING_ENABLED } from "@/lib/feature-flags";

export default function AuthProvider({ children }: { children: React.ReactNode }) {
    // Phase 1: sign-in is switched off (lib/feature-flags.ts) and every auth route
    // is 404d by the middleware, so /api/auth/session is not reachable either.
    // SessionProvider still fetches it on mount by default, which surfaced as a
    // next-auth CLIENT_FETCH_ERROR in the console on every page.
    //
    // Passing an explicit `session={null}` makes next-auth treat the session as
    // already resolved, so it never calls the endpoint: _getSession() returns
    // early while _session is null, and the visibilitychange / poll refetches are
    // guarded by the same check. useSession() keeps working and reports
    // "unauthenticated", so no consumer component needs to change.
    //
    // The provider itself must stay mounted: useSession() throws outside it.
    // Flipping AUTH_AND_BOOKING_ENABLED back to true restores normal fetching.
    if (!AUTH_AND_BOOKING_ENABLED) {
        return (
            <SessionProvider
                session={null}
                refetchOnWindowFocus={false}
                refetchInterval={0}
            >
                {children}
            </SessionProvider>
        );
    }

    return (
        <SessionProvider>
            {children}
        </SessionProvider>
    );
}