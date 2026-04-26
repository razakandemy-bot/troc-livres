import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/Badge";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { ReportButton } from "./ReportButton";
import { FavoriteButton } from "./FavoriteButton";
import { TrackView } from "./TrackView";
import {
  CATEGORY_LABELS, CONDITION_LABELS, TYPE_COLORS, TYPE_LABELS,
} from "@/lib/constants";
import { formatXOF, publicPhotoUrl, timeAgo } from "@/lib/utils";
import type { BookCategory, BookCondition, ListingType } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("listings").select("title, type").eq("id", id).maybeSingle();
  return data ? { title: `${data.title} — ${TYPE_LABELS[data.type as keyof typeof TYPE_LABELS] ?? ""}` } : {};
}

export default async function ListingPage({
  params,
}: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: listing } = await supabase
    .from("listings")
    .select(`
      id, title, author, category, subject, level, description,
      type, condition, price_xof, trade_for, city, status,
      created_at, contact_count, views, user_id,
      profiles:profiles!listings_user_id_fkey (
        id, display_name, whatsapp_number, city, reputation_avg, reputation_count, avatar_url
      ),
      listing_photos ( storage_path, position )
    `)
    .eq("id", id)
    .maybeSingle();

  if (!listing) notFound();

  // Normalisation des champs typés (Supabase renvoie `any` pour les enums)
  const listingType = listing.type as ListingType;
  const listingCategory = listing.category as BookCategory;
  const listingCondition = listing.condition as BookCondition;

  const owner = Array.isArray(listing.profiles) ? listing.profiles[0] : listing.profiles;
  const photos = ((listing.listing_photos ?? []) as Array<{ storage_path: string; position: number }>)
    .sort((a, b) => a.position - b.position);
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;

  const { data: { user } } = await supabase.auth.getUser();
  const { data: viewerProfile } = user
    ? await supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle()
    : { data: null };

  const isOwner = user?.id === owner?.id;

  return (
    <article className="space-y-4 pb-24">
      <TrackView listingId={listing.id} />

      <Link href="/recherche" className="text-sm text-primary-700 hover:underline">
        ← Retour aux résultats
      </Link>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        {photos.length > 0 ? (
          <div className="relative aspect-[4/3] w-full bg-gray-100">
            <Image
              src={publicPhotoUrl(supabaseUrl, photos[0].storage_path)}
              alt={listing.title}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 600px"
              className="object-cover"
            />
          </div>
        ) : (
          <div className="flex aspect-[4/3] items-center justify-center bg-gray-100 text-6xl">📚</div>
        )}

        {photos.length > 1 && (
          <div className="flex gap-2 overflow-x-auto p-2">
            {photos.slice(1).map((p) => (
              <div key={p.storage_path} className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg">
                <Image
                  src={publicPhotoUrl(supabaseUrl, p.storage_path)}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${TYPE_COLORS[listingType]}`}>
            {TYPE_LABELS[listingType]}
          </span>
          {listing.status === "reserve" && <Badge className="bg-amber-100 text-amber-800">Réservé</Badge>}
        </div>
        <h1 className="text-xl font-bold text-gray-900">{listing.title}</h1>
        {listing.author && <p className="text-sm text-gray-600">par {listing.author}</p>}

        {listingType === "vente" && listing.price_xof !== null && (
          <p className="text-2xl font-bold text-primary-700">{formatXOF(listing.price_xof)}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-xl border border-gray-200 bg-white p-3 text-sm">
        <div><span className="text-gray-500">Catégorie</span><div className="font-medium">{CATEGORY_LABELS[listingCategory]}</div></div>
        <div><span className="text-gray-500">État</span><div className="font-medium">{CONDITION_LABELS[listingCondition]}</div></div>
        {listing.level && <div><span className="text-gray-500">Niveau</span><div className="font-medium">{listing.level}</div></div>}
        {listing.subject && <div><span className="text-gray-500">Matière</span><div className="font-medium">{listing.subject}</div></div>}
        <div><span className="text-gray-500">Ville</span><div className="font-medium">{listing.city}</div></div>
        <div><span className="text-gray-500">Publié</span><div className="font-medium">{timeAgo(listing.created_at)}</div></div>
      </div>

      {listing.description && (
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <h2 className="mb-1 font-bold text-gray-900">Description</h2>
          <p className="whitespace-pre-line text-sm text-gray-700">{listing.description}</p>
        </div>
      )}

      {listingType === "troc" && listing.trade_for && (
        <div className="rounded-xl border-2 border-primary-200 bg-primary-50 p-4">
          <h2 className="mb-1 font-bold text-primary-800">🔄 Recherche en échange</h2>
          <p className="text-sm text-primary-900">{listing.trade_for}</p>
        </div>
      )}

      {owner && (
        <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-100 text-xl font-bold text-primary-700">
            {owner.display_name?.[0]?.toUpperCase() ?? "?"}
          </div>
          <div className="flex-1">
            <p className="font-semibold text-gray-900">{owner.display_name}</p>
            <p className="text-xs text-gray-500">
              {owner.city}
              {owner.reputation_count > 0 && (
                <> • ⭐ {Number(owner.reputation_avg).toFixed(1)} ({owner.reputation_count})</>
              )}
            </p>
          </div>
        </div>
      )}

      {!isOwner && owner && (
        <div className="space-y-2">
          <WhatsAppButton
            listingId={listing.id}
            ownerWhatsApp={owner.whatsapp_number}
            ownerName={owner.display_name}
            bookTitle={listing.title}
            type={listingType}
            fromName={viewerProfile?.display_name}
          />
          {!user && (
            <p className="text-center text-xs text-gray-500">
              <Link href="/connexion" className="underline">Connecte-toi</Link> pour signaler ou ajouter aux favoris.
            </p>
          )}
        </div>
      )}

      {user && !isOwner && (
        <div className="flex items-center justify-between gap-2 pt-2">
          <FavoriteButton listingId={listing.id} userId={user.id} />
          <ReportButton listingId={listing.id} />
        </div>
      )}

      {isOwner && (
        <div className="rounded-xl border-2 border-primary-200 bg-primary-50 p-4 text-sm">
          <p className="mb-2 font-bold text-primary-900">C'est ton annonce.</p>
          <Link href="/mes-annonces" className="font-semibold text-primary-700 underline">
            Gérer mes annonces →
          </Link>
        </div>
      )}
    </article>
  );
}
