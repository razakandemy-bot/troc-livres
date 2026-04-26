import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PublishForm } from "./PublishForm";

export const metadata: Metadata = { title: "Publier un livre" };

export default async function PublierPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?retour=/publier");

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, display_name, whatsapp_number, city")
    .eq("id", user.id)
    .maybeSingle();

  // Sécurité : on n'autorise pas la publication tant que le numéro WhatsApp n'est pas réel.
  const hasValidWhatsApp =
    profile?.whatsapp_number && profile.whatsapp_number !== "+22900000000";

  if (!hasValidWhatsApp) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-bold text-gray-900">Publier un livre</h1>
        <div className="rounded-xl border-2 border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-bold">⚠ Renseigne d'abord ton numéro WhatsApp</p>
          <p className="mt-1">
            Sans numéro valide, personne ne pourra te contacter pour les échanges.
          </p>
          <a href="/profil" className="mt-3 inline-block rounded-lg bg-amber-600 px-3 py-1.5 font-bold text-white">
            Compléter mon profil
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-gray-900">Publier un livre</h1>
      <p className="text-sm text-gray-600">
        Remplis le formulaire. Les autres utilisateurs verront cette annonce et pourront te contacter via WhatsApp.
      </p>
      <PublishForm defaultCity={profile?.city ?? ""} />
    </div>
  );
}
