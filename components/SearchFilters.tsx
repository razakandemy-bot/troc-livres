"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import {
  CATEGORY_LABELS, SCHOOL_LEVELS, SEARCH_RADII, TYPE_LABELS,
} from "@/lib/constants";
import { Field, Input, Select } from "./ui/Input";
import { Button } from "./ui/Button";
import type { ListingType, BookCategory } from "@/lib/types";

const ALL_LEVELS = Object.entries(SCHOOL_LEVELS).flatMap(([group, levels]) =>
  levels.map((l) => ({ group, value: l })),
);

export function SearchFilters({ defaultRadius = 25 }: { defaultRadius?: number }) {
  const router = useRouter();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [q, setQ] = useState(params.get("q") ?? "");
  const [type, setType] = useState(params.get("type") ?? "");
  const [category, setCategory] = useState(params.get("cat") ?? "");
  const [level, setLevel] = useState(params.get("niveau") ?? "");
  const [radius, setRadius] = useState(params.get("rayon") ?? String(defaultRadius));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (type) sp.set("type", type);
    if (category) sp.set("cat", category);
    if (level) sp.set("niveau", level);
    if (radius) sp.set("rayon", radius);
    startTransition(() => router.push(`/recherche?${sp.toString()}`));
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-xl border border-gray-200 bg-white p-4">
      <Field label="Mot-clé">
        <Input
          type="search"
          inputMode="search"
          placeholder="Ex : Maths Terminale D, Bescherelle..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Type">
          <Select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">Tous</option>
            {(Object.keys(TYPE_LABELS) as ListingType[]).map((t) => (
              <option key={t} value={t}>{TYPE_LABELS[t]}</option>
            ))}
          </Select>
        </Field>

        <Field label="Catégorie">
          <Select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">Toutes</option>
            {(Object.keys(CATEGORY_LABELS) as BookCategory[]).map((c) => (
              <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Niveau">
          <Select value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="">Tous</option>
            {Object.entries(SCHOOL_LEVELS).map(([group, lvls]) => (
              <optgroup key={group} label={group}>
                {lvls.map((l) => <option key={l} value={l}>{l}</option>)}
              </optgroup>
            ))}
          </Select>
        </Field>

        <Field label="Rayon (km)">
          <Select value={radius} onChange={(e) => setRadius(e.target.value)}>
            {SEARCH_RADII.map((r) => <option key={r} value={r}>{r} km</option>)}
          </Select>
        </Field>
      </div>

      <Button type="submit" fullWidth disabled={isPending}>
        {isPending ? "Recherche…" : "Rechercher"}
      </Button>
    </form>
  );
}
