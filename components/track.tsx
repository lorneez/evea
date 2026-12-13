"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics";

/** Records one consented event when a server-rendered page is opened. */
export default function Track({ name, value }: { name: Parameters<typeof track>[0]; value?: string }) {
  useEffect(() => {
    track(name, value);
  }, [name, value]);
  return null;
}
