import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { BookCard } from "@/components/BookCard";
import { SearchFilters } from "@/components/SearchFilters";
import { LocationButton } from "@/components/LocationButton";
import { BENIN_CENTER } from "@/lib/constants";
import type {
  BookCategory, ListingType, NearbyListing,
} from "@/lib/types";

export const metadata: Metadata = { title: "Recherche" };
export const dynamic = "force-dynamic";

interface SP {
  q?: string; type?: string; cat?: string; niveau?: string;
  rayon?: string; lat?: string; lng?: string;
}

export default async function RecherchePage({
  searchParams,
}: {
  searchParams: Promise<SP>;
}) {
  const sp = await searchParams;
  const lat = sp.lat ? Number(sp.lat) : BENIN_CENTER.lat;
  const lng = sp.lng ? Number(sp.lng) : BENIN_CENTER.lng;
  const radius = sp.rayon ? Number(sp.rayon) : 25;
  const hasUserLoc = !!(sp.lat && sp.lng);

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("nearby_listings", {
    p_lat: lat,
    p_lng: lng,
    p_radius_km: hasUserLoc ? radius : 1000,
    p_type: (sp.type as ListingType) || null,
    p_category: (sp.cat as BookCategory) || null,
    p_level: sp.niveau || null,
    p_query: sp.q || null,
    p_limit: 60,
  });

  const listings = (data as NearbyListing[] | null) ?? [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">Recherche</h1>
        {!hasUserLoc && <LocationButton />}
      </div>

      <SearchFilters defaultRadius={radius} />

      {error ? (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          Erreur : {error.message}
        </p>
      ) : listings.length === 0 ? (
        <p className="rounded-xl border-2 border-dashed p-6 text-center text-sm text-gray-600">
          Aucun résultat. Essaie d'élargir le rayon ou de retirer un filtre.
        </p>
      ) : (
        <>
          <p className="text-sm text-gray-600">
            <b>{listings.length}</b> résultat{listings.length > 1 && "s"}
            {hasUserLoc && ` dans un rayon de ${radius} km`}.
          </p>
          <div className="grid grid-cols-2 gap-3">
            {listings.map((l) => <BookCard key={l.id} listing={l} />)}
          </div>
        </>
      )}
    </div>
  );
}
