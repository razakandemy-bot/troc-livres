"use client";

import Link from "next/link";

export default function ErrorBoundary({
  error, reset,
}: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="py-16 text-center">
      <div className="mb-4 text-6xl">⚠️</div>
      <h1 className="mb-2 text-xl font-bold">Quelque chose s'est mal passé</h1>
      <p className="mb-6 text-sm text-gray-600">{error.message}</p>
      <div className="flex justify-center gap-2">
        <button onClick={reset} className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-bold text-white">
          Réessayer
        </button>
        <Link href="/" className="rounded-lg border border-primary-600 px-4 py-2 text-sm font-bold text-primary-700">
          Accueil
        </Link>
      </div>
    </div>
  );
}
