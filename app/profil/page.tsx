import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ProfileForm } from "./ProfileForm";
import { LogoutButton } from "./LogoutButton";

export const metadata: Metadata = { title: "Mon profil" };

export default async function ProfilPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?retour=/profil");

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, whatsapp_number, city, bio, reputation_avg, reputation_count, created_at")
    .eq("id", user.id)
    .maybeSingle();

  const { count: listingsCount } = await supabase
    .from("listings")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold text-gray-900">Mon profil</h1>

      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-100 text-2xl font-bold text-primary-700">
            {profile?.display_name?.[0]?.toUpperCase() ?? "?"}
          </div>
          <div className="flex-1">
            <p className="font-bold text-gray-900">{profile?.display_name}</p>
            <p className="text-xs text-gray-500">{user.email}</p>
            {profile && profile.reputation_count > 0 && (
              <p className="mt-0.5 text-xs text-amber-700">
                ⭐ {Number(profile.reputation_avg).toFixed(1)} ({profile.reputation_count} avis)
              </p>
            )}
          </div>
        </div>
        <p className="mt-3 text-sm text-gray-600">
          <b>{listingsCount ?? 0}</b> annonce{(listingsCount ?? 0) > 1 && "s"} publiée{(listingsCount ?? 0) > 1 && "s"}.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Link href="/mes-annonces" className="rounded-lg bg-primary-600 px-4 py-3 text-center text-sm font-bold text-white">
          📚 Mes annonces
        </Link>
        <Link href="/favoris" className="rounded-lg border-2 border-primary-600 px-4 py-3 text-center text-sm font-bold text-primary-700">
          ❤️ Mes favoris
        </Link>
      </div>

      <h2 className="text-lg font-bold text-gray-900">Modifier mes informations</h2>
      <ProfileForm profile={profile} />

      <LogoutButton />
    </div>
  );
}
