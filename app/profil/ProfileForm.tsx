"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Input";
import { createClient } from "@/lib/supabase/client";
import { BENIN_CITIES, DEFAULT_COUNTRY_CODE } from "@/lib/constants";
import { normalizeWhatsApp } from "@/lib/utils";

interface Profile {
  display_name: string;
  whatsapp_number: string;
  city: string | null;
  bio: string | null;
}

export function ProfileForm({ profile }: { profile: Profile | null }) {
  const [displayName, setDisplayName] = useState(profile?.display_name ?? "");
  const [whatsapp, setWhatsapp] = useState(profile?.whatsapp_number ?? "");
  const [city, setCity] = useState(profile?.city ?? "Cotonou");
  const [bio, setBio] = useState(profile?.bio ?? "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const wa = normalizeWhatsApp(whatsapp, DEFAULT_COUNTRY_CODE);
    if (!wa) { setMsg({ kind: "err", text: "Numéro WhatsApp invalide." }); return; }
    if (displayName.trim().length < 2) { setMsg({ kind: "err", text: "Nom trop court." }); return; }

    setBusy(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setBusy(false); return; }
    const { error } = await supabase.from("profiles").update({
      display_name: displayName.trim(),
      whatsapp_number: wa,
      city,
      bio: bio.trim() || null,
    }).eq("id", user.id);
    setBusy(false);
    setMsg(error
      ? { kind: "err", text: error.message }
      : { kind: "ok", text: "Profil mis à jour." }
    );
  }

  return (
    <form onSubmit={save} className="space-y-3 rounded-xl border border-gray-200 bg-white p-4">
      <Field label="Nom ou pseudo" required>
        <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} required />
      </Field>
      <Field label="Numéro WhatsApp" required>
        <Input
          type="tel"
          inputMode="tel"
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
          required
          placeholder="+229 97 12 34 56"
        />
      </Field>
      <Field label="Ville">
        <Select value={city} onChange={(e) => setCity(e.target.value)}>
          {BENIN_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
          <option value="Autre">Autre</option>
        </Select>
      </Field>
      <Field label="Bio (facultatif)" hint={`${bio.length} / 280`}>
        <Textarea
          value={bio}
          onChange={(e) => setBio(e.target.value.slice(0, 280))}
          placeholder="Ex : Parent d'élève à Cotonou, je donne les livres de mon fils chaque année."
        />
      </Field>
      {msg && (
        <p className={`text-sm ${msg.kind === "ok" ? "text-secondary-700" : "text-red-700"}`}>
          {msg.text}
        </p>
      )}
      <Button type="submit" fullWidth disabled={busy}>
        {busy ? "Enregistrement…" : "Enregistrer"}
      </Button>
    </form>
  );
}
