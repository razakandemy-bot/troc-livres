import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/Badge";
import { TYPE_LABELS } from "@/lib/constants";
import { formatXOF, timeAgo } from "@/lib/utils";
import type { ListingType } from "@/lib/types";
import { ListingActions } from "./ListingActions";

export const metadata: Metadata = { title: "Mes annonces" };
export const dynamic = "force-dynamic";

export default async function MesAnnonces() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?retour=/mes-annonces");

  const { data: listings } = await supabase
    .from("listings")
    .select("id, title, type, price_xof, status, views, contact_count, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">Mes annonces</h1>
        <Link href="/publier" className="rounded-lg bg-primary-600 px-3 py-1.5 text-sm font-bold text-white">
          + Nouvelle
        </Link>
      </div>

      {!listings || listings.length === 0 ? (
        <p className="rounded-xl border-2 border-dashed p-6 text-center text-sm text-gray-600">
          Aucune annonce. <Link href="/publier" className="font-semibold text-primary-700 underline">Publie ton premier livre</Link>.
        </p>
      ) : (
        <ul className="space-y-2">
          {listings.map((l) => (
            <li key={l.id} className="rounded-xl border border-gray-200 bg-white p-3">
              <div className="flex items-start justify-between gap-2">
                <Link href={`/livre/${l.id}`} className="flex-1">
                  <p className="line-clamp-2 font-semibold text-gray-900">{l.title}</p>
                  <div className="mt-1 flex flex-wrap gap-1.5 text-xs">
                    <Badge>{TYPE_LABELS[l.type as ListingType]}</Badge>
                    {l.status !== "actif" && <Badge className="bg-amber-100 text-amber-800">{l.status}</Badge>}
                    {l.type === "vente" && l.price_xof !== null && (
                      <span className="font-bold text-primary-700">{formatXOF(l.price_xof)}</span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-gray-500">
                    👁 {l.views} · 💬 {l.contact_count} · {timeAgo(l.created_at)}
                  </p>
                </Link>
                <ListingActions listingId={l.id} status={l.status} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
