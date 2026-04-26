"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Input";
import { createClient } from "@/lib/supabase/client";
import { BENIN_CITIES, DEFAULT_COUNTRY_CODE } from "@/lib/constants";
import { normalizeWhatsApp } from "@/lib/utils";

export function SignupForm() {
  const [displayName, setDisplayName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [city, setCity] = useState("Cotonou");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (displayName.trim().length < 2) {
      setError("Indique un nom d'au moins 2 caractères."); return;
    }
    const wa = normalizeWhatsApp(whatsapp, DEFAULT_COUNTRY_CODE);
    if (!wa) {
      setError("Numéro WhatsApp invalide. Format attendu : +229 97 12 34 56."); return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const redirect = `${window.location.origin}/auth/callback?next=/profil`;
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: redirect,
          data: { display_name: displayName.trim(), whatsapp_number: wa, city },
        },
      });
      if (error) throw error;
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-lg border border-secondary-100 bg-secondary-50 p-4 text-sm text-secondary-700">
        ✅ Compte créé. Vérifie tes emails (et les spams) pour activer la session.
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-xl border border-gray-200 bg-white p-4">
      <Field label="Nom ou pseudo" required hint="Visible par les autres utilisateurs.">
        <Input
          type="text"
          required
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Ex : Aminata"
          autoComplete="name"
        />
      </Field>

      <Field
        label="Numéro WhatsApp"
        required
        hint="Format : 97 12 34 56 (Bénin) ou international avec +."
      >
        <Input
          type="tel"
          inputMode="tel"
          required
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
          placeholder="+229 97 12 34 56"
          autoComplete="tel"
        />
      </Field>

      <Field label="Ville" required>
        <Select value={city} onChange={(e) => setCity(e.target.value)} required>
          {BENIN_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
          <option value="Autre">Autre</option>
        </Select>
      </Field>

      <Field label="Email" required hint="Sert uniquement à se connecter.">
        <Input
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="ton.email@exemple.com"
        />
      </Field>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button type="submit" fullWidth disabled={loading}>
        {loading ? "Création…" : "Créer mon compte"}
      </Button>
      <p className="text-center text-xs text-gray-500">
        En t'inscrivant, tu acceptes la charte d'usage : ne propose que des livres que tu possèdes,
        respecte les autres membres et signale tout abus.
      </p>
    </form>
  );
}
