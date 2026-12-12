"use client";

import { ConvexProvider, ConvexReactClient } from "convex/react";
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { api } from "@/convex/_generated/api";

export type JoinResult = { ok: true } | { ok: false; error: string };
type Join = (email: string) => Promise<JoinResult>;

// Without a Convex URL (e.g. a build with no env), signup stays a local
// simulation so the preview never breaks.
const SignupBackendContext = createContext<Join>(async () => ({ ok: true }));

export function useJoin(): Join {
  return useContext(SignupBackendContext);
}

/** True when a Convex deployment is configured for this build. */
export const HAS_BACKEND = Boolean(process.env.NEXT_PUBLIC_CONVEX_URL);

export default function SignupBackend({ children }: { children: ReactNode }) {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;
  const client = useMemo(() => (url ? new ConvexReactClient(url) : null), [url]);
  const join = useMemo<Join>(
    () =>
      client
        ? (email) => client.mutation(api.signups.join, { email })
        : async () => ({ ok: true }),
    [client]
  );

  const tree = (
    <SignupBackendContext.Provider value={join}>{children}</SignupBackendContext.Provider>
  );
  return client ? <ConvexProvider client={client}>{tree}</ConvexProvider> : tree;
}
