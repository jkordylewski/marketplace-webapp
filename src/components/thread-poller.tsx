"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Keeps a message thread near-live without websockets: periodically asks
 * the router to re-fetch the current Server Component tree.
 */
export function ThreadPoller({ intervalMs = 4000 }: { intervalMs?: number }) {
  const router = useRouter();

  useEffect(() => {
    const id = setInterval(() => router.refresh(), intervalMs);
    return () => clearInterval(id);
  }, [router, intervalMs]);

  return null;
}
