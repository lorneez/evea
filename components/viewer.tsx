"use client";

import { useConvexAuth, useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { createContext, useContext, useEffect, type ReactNode } from "react";
import { api } from "@/convex/_generated/api";

export type Viewer = FunctionReturnType<typeof api.users.viewer>;

const ViewerContext = createContext<Viewer>(null);
export const useViewer = () => useContext(ViewerContext);

/** What was typed at sign-up, held in this browser until the emailed link signs
 *  the person in (the link only works in this browser anyway). */
export type PendingProfile = { name?: string; locale?: string; emailRituals?: boolean; emailLaunches?: boolean; consentText?: string };
const PENDING = "evea:pending-profile";

export function holdProfile(profile: PendingProfile) {
  try {
    window.localStorage.setItem(PENDING, JSON.stringify(profile));
  } catch {}
}

export function ViewerProvider({ initial, children }: { initial: Viewer; children: ReactNode }) {
  const live = useQuery(api.users.viewer);
  const { isAuthenticated } = useConvexAuth();
  const save = useMutation(api.users.updateProfile);

  useEffect(() => {
    if (!isAuthenticated) return;
    try {
      const held = window.localStorage.getItem(PENDING);
      if (!held) return;
      window.localStorage.removeItem(PENDING);
      void save(JSON.parse(held) as PendingProfile).catch(() => window.localStorage.setItem(PENDING, held));
    } catch {}
  }, [isAuthenticated, save]);

  return <ViewerContext.Provider value={live === undefined ? initial : live}>{children}</ViewerContext.Provider>;
}
