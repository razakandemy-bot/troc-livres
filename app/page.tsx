import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { BookCard } from "@/components/BookCard";
import { LocationButton } from "@/components/LocationButton";
import { BENIN_CENTER } from "@/lib/constants";
import type { NearbyListing } from "@/lib/types";

export const dynamic = "force-dynamic";

interface SearchParams { lat?: string; lng?: string }

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const lat = sp.lat ? Number(sp.lat) : BENIN_CENTER.lat;
  const lng = sp.lng ? Number(sp.lng) : BENIN_CENTER.lng;
  const hasUserLoc = !!(sp.lat && sp.lng);

  const supabase = await createClient();
  const { data: listings, error } = await supabase.rpc("nearby_listings", {
    p_lat: lat, p_lng: lng, p_radius_km: hasUserLoc ? 50 : 1000, p_limit: 20,
  });

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 p-5 text-white shadow-md">
        <h1 className="text-xl font-bold">Des livres qui passent de main en main</h1>
        <p className="mt-1 text-sm text-white/90">
          Donne, troque ou achète à coût réduit des livres scolaires près de chez toi.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href="/publier"
            className="rounded-lg bg-white px-4 py-2 text-sm font-bold text-primary-700 shadow"
          >
            ➕ Publier un livre
          </Link>
          <Link
            href="/recherche"
            className="rounded-lg bg-primary-800/40 px-4 py-2 text-sm font-bold text-white"
          >
            🔎 Rechercher
          </Link>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">
            {hasUserLoc ? "Près de chez toi" : "Récents"}
          </h2>
          {!hasUserLoc && <LocationButton />}
        </div>

        {error && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            Impossible de charger les livres. {error.message}
          </p>
        )}

        {!error && (!listings || listings.length === 0) && (
          <div className="rounded-xl border-2 border-dashed border-gray-200 p-8 text-center">
            <div className="mb-2 text-4xl">📚</div>
            <p className="text-sm text-gray-600">
              Aucune annonce pour l'instant. Sois le premier à publier !
            </p>
            <Link
              href="/publier"
              className="mt-3 inline-block rounded-lg bg-primary-600 px-4 py-2 text-sm font-bold text-white"
            >
              Publier un livre
            </Link>
          </div>
        )}

        {listings && listings.length > 0 && (
          <div className="grid grid-cols-2 gap-3">
            {(listings as NearbyListing[]).map((l) => (
              <BookCard key={l.id} listing={l} />
            ))}
          </div>
        )}
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-4 text-sm text-gray-700">
        <h3 className="mb-2 font-bold text-gray-900">Comment ça marche ?</h3>
        <ol className="list-decimal space-y-1 pl-5">
          <li>Trouve un livre près de toi (ou publie le tien).</li>
          <li>Clique sur <b>Contacter sur WhatsApp</b> pour discuter avec le posteur.</li>
          <li>Convenez d'un point de rendez-vous : école, maison de quartier, marché…</li>
          <li>Faites l'échange et laissez un avis pour aider la communauté.</li>
        </ol>
      </section>
    </div>
  );
}
