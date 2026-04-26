import Link from "next/link";
import Image from "next/image";
import { Badge } from "./ui/Badge";
import {
  CONDITION_LABELS, TYPE_COLORS, TYPE_LABELS,
} from "@/lib/constants";
import { formatDistance, formatXOF, publicPhotoUrl, timeAgo } from "@/lib/utils";
import type { NearbyListing } from "@/lib/types";

interface Props {
  listing: NearbyListing;
}

export function BookCard({ listing }: Props) {
  const photoUrl = listing.cover_photo
    ? publicPhotoUrl(process.env.NEXT_PUBLIC_SUPABASE_URL!, listing.cover_photo)
    : null;

  return (
    <Link
      href={`/livre/${listing.id}`}
      className="group block overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
    >
      <div className="relative aspect-[4/3] w-full bg-gray-100">
        {photoUrl ? (
          <Image
            src={photoUrl}
            alt={listing.title}
            fill
            sizes="(max-width: 640px) 50vw, 250px"
            className="object-cover transition group-hover:scale-[1.02]"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-4xl">📚</div>
        )}
        <div className="absolute left-2 top-2">
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${TYPE_COLORS[listing.type]}`}
          >
            {TYPE_LABELS[listing.type]}
          </span>
        </div>
        {listing.distance_km !== null && (
          <div className="absolute right-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-[11px] text-white">
            {formatDistance(listing.distance_km)}
          </div>
        )}
      </div>

      <div className="p-3">
        <h3 className="line-clamp-2 text-sm font-semibold text-gray-900">
          {listing.title}
        </h3>
        {listing.level && (
          <p className="mt-0.5 text-xs text-gray-500">{listing.level}</p>
        )}
        <div className="mt-2 flex items-center justify-between">
          <Badge>{CONDITION_LABELS[listing.condition]}</Badge>
          {listing.type === "vente" && (
            <span className="text-sm font-bold text-primary-700">
              {formatXOF(listing.price_xof)}
            </span>
          )}
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] text-gray-500">
          <span className="truncate">{listing.city}</span>
          <span>{timeAgo(listing.created_at)}</span>
        </div>
      </div>
    </Link>
  );
}
