"use client";

import { useEffect, useState } from "react";

interface Coords { lat: number; lng: number }

const STORAGE_KEY = "troclivres.location";

export function readStoredLocation(): Coords | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const obj = JSON.parse(raw);
    if (typeof obj?.lat === "number" && typeof obj?.lng === "number") return obj;
  } catch {}
  return null;
}

export function LocationButton({ onLocated }: { onLocated?: (c: Coords) => void }) {
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [coords, setCoords] = useState<Coords | null>(null);

  useEffect(() => {
    const stored = readStoredLocation();
    if (stored) { setCoords(stored); setStatus("ok"); }
  }, []);

  function ask() {
    if (!("geolocation" in navigator)) { setStatus("error"); return; }
    setStatus("loading");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const c = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCoords(c);
        setStatus("ok");
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(c)); } catch {}
        onLocated?.(c);
        // recharge la page pour que le serveur reçoive la position via cookie/URL
        const url = new URL(window.location.href);
        url.searchParams.set("lat", String(c.lat));
        url.searchParams.set("lng", String(c.lng));
        window.location.href = url.toString();
      },
      () => setStatus("error"),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60_000 },
    );
  }

  return (
    <button
      type="button"
      onClick={ask}
      className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
    >
      <span aria-hidden>📍</span>
      {status === "loading" && "Localisation…"}
      {status === "ok" && coords && "Position OK"}
      {status === "error" && "Position refusée — réessayer"}
      {status === "idle" && "Utiliser ma position"}
    </button>
  );
}
