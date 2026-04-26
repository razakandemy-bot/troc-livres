"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function ListingActions({
  listingId, status,
}: { listingId: string; status: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  async function setStatus(newStatus: "actif" | "reserve" | "cloture") {
    setBusy(true);
    const supabase = createClient();
    await supabase.from("listings").update({ status: newStatus }).eq("id", listingId);
    setBusy(false); setOpen(false);
    router.refresh();
  }

  async function remove() {
    if (!confirm("Supprimer définitivement cette annonce ?")) return;
    setBusy(true);
    const supabase = createClient();
    await supabase.from("listings").delete().eq("id", listingId);
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
        aria-label="Actions"
      >⋮</button>
      {open && (
        <div className="absolute right-0 top-full z-20 mt-1 w-44 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg">
          {status !== "actif" && (
            <button onClick={() => setStatus("actif")} disabled={busy}
              className="block w-full px-3 py-2 text-left text-sm hover:bg-gray-50">
              Réactiver
            </button>
          )}
          {status === "actif" && (
            <>
              <button onClick={() => setStatus("reserve")} disabled={busy}
                className="block w-full px-3 py-2 text-left text-sm hover:bg-gray-50">
                Marquer comme réservé
              </button>
              <button onClick={() => setStatus("cloture")} disabled={busy}
                className="block w-full px-3 py-2 text-left text-sm hover:bg-gray-50">
                Clôturer
              </button>
            </>
          )}
          <button onClick={remove} disabled={busy}
            className="block w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50">
            Supprimer
          </button>
        </div>
      )}
    </div>
  );
}
