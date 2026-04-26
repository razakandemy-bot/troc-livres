"use client";

import { useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";

export function TrackView({ listingId }: { listingId: string }) {
  const fired = useRef(false);
  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    const supabase = createClient();
    supabase.rpc("increment_view", { p_listing: listingId }).then(() => {});
  }, [listingId]);
  return null;
}
