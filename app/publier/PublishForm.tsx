"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import imageCompression from "browser-image-compression";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Input";
import { createClient } from "@/lib/supabase/client";
import {
  BENIN_CITIES, CATEGORY_LABELS, CONDITION_LABELS,
  SCHOOL_LEVELS, SUBJECTS, TYPE_LABELS,
} from "@/lib/constants";
import type { BookCategory, BookCondition, ListingType } from "@/lib/types";

const MAX_PHOTOS = 4;

export function PublishForm({ defaultCity }: { defaultCity: string }) {
  const router = useRouter();
  const [type, setType] = useState<ListingType>("don");
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState<BookCategory>("manuel_scolaire");
  const [level, setLevel] = useState("");
  const [subject, setSubject] = useState("");
  const [condition, setCondition] = useState<BookCondition>("bon");
  const [price, setPrice] = useState("");
  const [tradeFor, setTradeFor] = useState("");
  const [city, setCity] = useState(defaultCity || "Cotonou");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");

  function pickPhotos(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    const next = [...photos, ...files].slice(0, MAX_PHOTOS);
    setPhotos(next);
  }

  function removePhoto(idx: number) {
    setPhotos(photos.filter((_, i) => i !== idx));
  }

  function captureLocation() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (p) => setCoords({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => setError("Position non disponible. L'annonce sera publiée sans géoloc précise."),
      { enableHighAccuracy: false, timeout: 8000 },
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (title.trim().length < 2) { setError("Indique un titre."); return; }
    if (type === "vente") {
      const n = Number(price);
      if (!Number.isFinite(n) || n < 0) { setError("Prix invalide."); return; }
    }

    setBusy(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Non connecté");

      // 1) Insertion de l'annonce (sans géoloc d'abord, on update après)
      setProgress("Création de l'annonce…");
      const insertPayload = {
        user_id: user.id,
        title: title.trim(),
        author: author.trim() || null,
        category,
        subject: subject || null,
        level: level || null,
        description: description.trim() || null,
        type,
        condition,
        price_xof: type === "vente" ? Number(price) : null,
        trade_for: type === "troc" ? (tradeFor.trim() || null) : null,
        city,
      };
      const { data: created, error: insErr } = await supabase
        .from("listings").insert(insertPayload).select("id").single();
      if (insErr) throw insErr;

      // 2) Géoloc via fonction PostGIS si on a des coords
      if (coords) {
        await supabase.rpc("set_listing_location", {
          p_listing: created.id, p_lat: coords.lat, p_lng: coords.lng,
        });
      }

      // 3) Upload des photos (compression côté client)
      for (let i = 0; i < photos.length; i++) {
        setProgress(`Photo ${i + 1}/${photos.length}…`);
        const file = photos[i];
        const compressed = await imageCompression(file, {
          maxSizeMB: 0.5,
          maxWidthOrHeight: 1280,
          useWebWorker: true,
          fileType: "image/webp",
        });
        const path = `${user.id}/${created.id}/${Date.now()}-${i}.webp`;
        const { error: upErr } = await supabase.storage
          .from("book-photos")
          .upload(path, compressed, { upsert: false, contentType: "image/webp" });
        if (upErr) throw upErr;
        await supabase.from("listing_photos").insert({
          listing_id: created.id, storage_path: path, position: i,
        });
      }

      router.push(`/livre/${created.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de la publication");
      setBusy(false);
      setProgress("");
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {/* Type d'annonce — choix très visible */}
      <div className="grid grid-cols-3 gap-2">
        {(Object.keys(TYPE_LABELS) as ListingType[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setType(t)}
            className={`rounded-xl border-2 p-3 text-sm font-bold transition ${
              type === t
                ? "border-primary-600 bg-primary-50 text-primary-800"
                : "border-gray-200 bg-white text-gray-600"
            }`}
          >
            {TYPE_LABELS[t]}
          </button>
        ))}
      </div>

      <Field label="Titre du livre" required>
        <Input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={120} placeholder="Ex : Mathématiques 6ème — CIAM" />
      </Field>

      <Field label="Auteur ou éditeur">
        <Input value={author} onChange={(e) => setAuthor(e.target.value)} maxLength={120} placeholder="Ex : CIAM, Bordas, Hatier..." />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Catégorie" required>
          <Select value={category} onChange={(e) => setCategory(e.target.value as BookCategory)}>
            {(Object.keys(CATEGORY_LABELS) as BookCategory[]).map((c) => (
              <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
            ))}
          </Select>
        </Field>
        <Field label="État" required>
          <Select value={condition} onChange={(e) => setCondition(e.target.value as BookCondition)}>
            {(Object.keys(CONDITION_LABELS) as BookCondition[]).map((c) => (
              <option key={c} value={c}>{CONDITION_LABELS[c]}</option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Niveau">
          <Select value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="">—</option>
            {Object.entries(SCHOOL_LEVELS).map(([g, lvls]) => (
              <optgroup key={g} label={g}>
                {lvls.map((l) => <option key={l} value={l}>{l}</option>)}
              </optgroup>
            ))}
          </Select>
        </Field>
        <Field label="Matière">
          <Select value={subject} onChange={(e) => setSubject(e.target.value)}>
            <option value="">—</option>
            {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
        </Field>
      </div>

      {type === "vente" && (
        <Field label="Prix (FCFA)" required hint="Prix réduit recommandé pour rester accessible.">
          <Input
            type="number"
            inputMode="numeric"
            min={0}
            max={1000000}
            step={500}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Ex : 1500"
            required
          />
        </Field>
      )}

      {type === "troc" && (
        <Field label="Ce que tu souhaites en échange" hint="Décris brièvement les livres ou matières recherchés.">
          <Input value={tradeFor} onChange={(e) => setTradeFor(e.target.value)} maxLength={300} placeholder="Ex : Manuel Physique-Chimie 1ère D" />
        </Field>
      )}

      <Field label="Description" hint={`${description.length} / 2000`}>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value.slice(0, 2000))}
          placeholder="Détails utiles : édition, année, état des pages, soulignements..."
        />
      </Field>

      <Field label="Ville" required>
        <Select value={city} onChange={(e) => setCity(e.target.value)} required>
          {BENIN_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
          <option value="Autre">Autre</option>
        </Select>
      </Field>

      <div>
        <p className="mb-1 text-sm font-medium text-gray-800">Position précise (facultative)</p>
        <button
          type="button"
          onClick={captureLocation}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium hover:bg-gray-50"
        >
          📍 {coords ? "Position OK ✓" : "Utiliser ma position actuelle"}
        </button>
        <p className="mt-1 text-xs text-gray-500">
          Améliore le tri par proximité pour les autres. Ta position exacte n'est jamais affichée publiquement.
        </p>
      </div>

      <div>
        <p className="mb-1 text-sm font-medium text-gray-800">Photos (jusqu'à {MAX_PHOTOS})</p>
        <div className="grid grid-cols-4 gap-2">
          {photos.map((p, i) => (
            <div key={i} className="relative aspect-square overflow-hidden rounded-lg border bg-gray-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={URL.createObjectURL(p)} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => removePhoto(i)}
                className="absolute right-1 top-1 rounded-full bg-red-600 px-1.5 text-xs text-white"
                aria-label="Supprimer"
              >×</button>
            </div>
          ))}
          {photos.length < MAX_PHOTOS && (
            <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-white text-xs text-gray-500 hover:bg-gray-50">
              <span className="text-2xl">📷</span>
              <span>Ajouter</span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                multiple
                className="hidden"
                onChange={pickPhotos}
              />
            </label>
          )}
        </div>
        <p className="mt-1 text-xs text-gray-500">
          Les photos sont compressées automatiquement pour économiser ta data.
        </p>
      </div>

      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <Button type="submit" fullWidth disabled={busy}>
        {busy ? (progress || "Publication…") : "Publier l'annonce"}
      </Button>
    </form>
  );
}
