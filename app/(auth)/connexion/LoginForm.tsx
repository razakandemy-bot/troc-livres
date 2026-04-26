"use client";

import { use, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";
import { createClient } from "@/lib/supabase/client";

interface Props {
  searchParams: Promise<{ retour?: string; erreur?: string }>;
}

export function LoginForm({ searchParams }: Props) {
  const sp = use(searchParams);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(sp.erreur ?? null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError(null);
    try {
      const supabase = createClient();
      const redirect = `${window.location.origin}/auth/callback?next=${encodeURIComponent(sp.retour ?? "/")}`;
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: redirect, shouldCreateUser: false },
      });
      if (error) {
        if (/sign|invite|not\s*found/i.test(error.message)) {
          throw new Error("Aucun compte avec cet email. Va sur « S'inscrire ».");
        }
        throw error;
      }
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
        ✅ Lien de connexion envoyé à <b>{email}</b>. Ouvre l'email sur ce même appareil pour te connecter.
        <p className="mt-2 text-xs text-secondary-700/80">
          Pense à vérifier les spams. Le lien expire dans 1 heure.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-xl border border-gray-200 bg-white p-4">
      <Field label="Email" required>
        <Input
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="ton.email@exemple.com"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </Field>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <Button type="submit" fullWidth disabled={loading}>
        {loading ? "Envoi…" : "Recevoir le lien"}
      </Button>
    </form>
  );
}
