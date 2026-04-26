import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Formate un prix en FCFA avec séparateurs adaptés
export function formatXOF(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return "";
  return new Intl.NumberFormat("fr-FR").format(amount) + " FCFA";
}

// Distance lisible
export function formatDistance(km: number | null | undefined): string {
  if (km === null || km === undefined) return "";
  if (km < 1) return `${Math.round(km * 1000)} m`;
  if (km < 10) return `${km.toFixed(1)} km`;
  return `${Math.round(km)} km`;
}

// Date relative en français
export function timeAgo(iso: string): string {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "à l'instant";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `il y a ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `il y a ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `il y a ${days} j`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `il y a ${weeks} sem.`;
  const months = Math.floor(days / 30);
  if (months < 12) return `il y a ${months} mois`;
  return `il y a ${Math.floor(months / 12)} an(s)`;
}

// Normalise un numéro WhatsApp au format E.164 (Bénin par défaut)
// Accepte: "97 12 34 56", "+22997123456", "0097123456", etc.
export function normalizeWhatsApp(input: string, defaultCC = "+229"): string | null {
  let s = input.replace(/[\s\-().]/g, "");
  if (s.startsWith("00")) s = "+" + s.slice(2);
  if (!s.startsWith("+")) {
    // Pas d'indicatif → on suppose le pays par défaut
    if (s.startsWith("0")) s = s.slice(1);
    s = defaultCC + s;
  }
  return /^\+[1-9][0-9]{7,14}$/.test(s) ? s : null;
}

// Construit un lien wa.me avec message pré-rempli
export function whatsappLink(numberE164: string, message: string): string {
  const num = numberE164.replace(/^\+/, "");
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
}

// Message type pré-rempli pour contact d'une annonce
export function buildContactMessage(args: {
  bookTitle: string;
  type: "don" | "troc" | "vente";
  fromName?: string;
}): string {
  const { bookTitle, type, fromName } = args;
  const intro = fromName ? `Bonjour, je suis ${fromName}.` : "Bonjour,";
  const action = {
    don: "Je suis intéressé(e) par le don du livre",
    troc: "Je suis intéressé(e) par le troc du livre",
    vente: "Je suis intéressé(e) par votre annonce du livre",
  }[type];
  return `${intro} ${action} « ${bookTitle} » publiée sur TrocLivres. Est-il toujours disponible ?`;
}

// Slug léger pour URLs
export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

// URL publique d'une photo du bucket
export function publicPhotoUrl(supabaseUrl: string, path: string): string {
  return `${supabaseUrl}/storage/v1/object/public/book-photos/${path}`;
}
