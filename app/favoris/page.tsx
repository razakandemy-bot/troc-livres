import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { BookCard } from "@/components/BookCard";
import type { NearbyListing } from "@/lib/types";

export const metadata: Metadata = { title: "Mes favoris" };
export const dynamic = "force-dynamic";

export default async function FavorisPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?retour=/favoris");

  // Récupère les favoris + jointure annonce + photo de couverture
  const { data: favs } = await supabase
    .from("favorites")
    .select(`
      created_at,
      listings:listings!favorites_listing_id_fkey (
        id, title, author, category, subject, level,
        type, condition, price_xof, city, created_at, user_id, status,
        profiles:profiles!listings_user_id_fkey ( display_name, reputation_avg ),
        listing_photos ( storage_path, position )
      )
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  // Mappe vers NearbyListing pour réutiliser BookCard
  const items: NearbyListing[] = (favs ?? []).flatMap((f): NearbyListing[] => {
    const l = Array.isArray(f.listings) ? f.listings[0] : f.listings;
    if (!l || l.status !== "actif") return [];
    const owner = Array.isArray(l.profiles) ? l.profiles[0] : l.profiles;
    const photos = ((l.listing_photos ?? []) as Array<{ storage_path: string; position: number }>)
      .sort((a, b) => a.position - b.position);
    return [{
      id: l.id,
      title: l.title,
      author: l.author,
      category: l.category,
      subject: l.subject,
      level: l.level,
      type: l.type,
      condition: l.condition,
      price_xof: l.price_xof,
      city: l.city,
      distance_km: null,
      created_at: l.created_at,
      user_id: l.user_id,
      display_name: owner?.display_name ?? "",
      reputation_avg: owner?.reputation_avg ?? 0,
      cover_photo: photos[0]?.storage_path ?? null,
    }];
  });

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-gray-900">Mes favoris</h1>
      {items.length === 0 ? (
        <p className="rounded-xl border-2 border-dashed p-6 text-center text-sm text-gray-600">
          Aucun favori. Ajoute des livres en touchant le ❤️ sur une fiche.
          <br /><br />
          <Link href="/recherche" className="font-semibold text-primary-700 underline">
            Rechercher des livres →
          </Link>
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {items.map((l) => <BookCard key={l.id} listing={l} />)}
        </div>
      )}
    </div>
  );
}
