"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function FavoriteButton({ listingId, userId }: { listingId: string; userId: string }) {
  const [fav, setFav] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.from("favorites").select("listing_id")
      .eq("user_id", userId).eq("listing_id", listingId).maybeSingle()
      .then(({ data }) => setFav(!!data));
  }, [listingId, userId]);

  async function toggle() {
    setBusy(true);
    const supabase = createClient();
    if (fav) {
      await supabase.from("favorites").delete()
        .eq("user_id", userId).eq("listing_id", listingId);
      setFav(false);
    } else {
      await supabase.from("favorites").insert({ user_id: userId, listing_id: listingId });
      setFav(true);
    }
    setBusy(false);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium hover:bg-gray-50"
    >
      <span aria-hidden>{fav ? "❤️" : "🤍"}</span>
      {fav ? "Retiré" : "Favori"}
    </button>
  );
}
