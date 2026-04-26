"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Field, Select, Textarea } from "@/components/ui/Input";

const REASONS = [
  { v: "arnaque", l: "Arnaque ou fausse annonce" },
  { v: "contenu_inapproprie", l: "Contenu inapproprié" },
  { v: "doublon", l: "Doublon d'annonce" },
  { v: "vendu_ailleurs", l: "Déjà vendu ailleurs" },
  { v: "autre", l: "Autre" },
];

export function ReportButton({ listingId }: { listingId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("autre");
  const [details, setDetails] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setBusy(false); return; }
    await supabase.from("reports").insert({
      listing_id: listingId,
      reporter_id: user.id,
      reason,
      details: details.trim() || null,
    });
    setBusy(false);
    setDone(true);
    setTimeout(() => setOpen(false), 1500);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg px-3 py-2 text-sm text-gray-500 hover:bg-gray-100"
      >
        🚩 Signaler
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center" onClick={() => setOpen(false)}>
          <div className="w-full max-w-md rounded-t-2xl bg-white p-5 sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
            {done ? (
              <p className="py-4 text-center text-sm text-secondary-700">
                ✅ Signalement envoyé. Merci de protéger la communauté.
              </p>
            ) : (
              <>
                <h3 className="mb-3 text-lg font-bold">Signaler cette annonce</h3>
                <div className="space-y-3">
                  <Field label="Raison">
                    <Select value={reason} onChange={(e) => setReason(e.target.value)}>
                      {REASONS.map((r) => <option key={r.v} value={r.v}>{r.l}</option>)}
                    </Select>
                  </Field>
                  <Field label="Détails (facultatif)">
                    <Textarea
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      maxLength={500}
                      placeholder="Donne plus de contexte si tu peux."
                    />
                  </Field>
                  <div className="flex gap-2">
                    <Button variant="ghost" fullWidth onClick={() => setOpen(false)} disabled={busy}>
                      Annuler
                    </Button>
                    <Button variant="danger" fullWidth onClick={submit} disabled={busy}>
                      {busy ? "Envoi…" : "Envoyer"}
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
