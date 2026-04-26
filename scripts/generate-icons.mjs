// Génère 3 icônes PWA (192, 512, maskable) via la lib `sharp` (déjà installée par Next.js).
// Usage : node scripts/generate-icons.mjs
//
// Logo : un livre stylisé sur fond orange (couleur de la marque).
// Tu peux remplacer par ton propre SVG en éditant la constante LOGO_SVG ci-dessous.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, "..", "public", "icons");
mkdirSync(OUT, { recursive: true });

const BG = "#d96416";   // primary-600
const FG = "#fef7ec";   // primary-50

// SVG simple : un livre avec un signet, centré.
function logoSVG(size, padding = 0.15, withBg = true) {
  const inner = size * (1 - padding * 2);
  const offset = size * padding;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  ${withBg ? `<rect width="${size}" height="${size}" fill="${BG}"/>` : ""}
  <g transform="translate(${offset}, ${offset})">
    <!-- Livre ouvert -->
    <path d="
      M ${inner * 0.05} ${inner * 0.25}
      Q ${inner * 0.45} ${inner * 0.10}, ${inner * 0.50} ${inner * 0.20}
      Q ${inner * 0.55} ${inner * 0.10}, ${inner * 0.95} ${inner * 0.25}
      L ${inner * 0.95} ${inner * 0.85}
      Q ${inner * 0.55} ${inner * 0.70}, ${inner * 0.50} ${inner * 0.80}
      Q ${inner * 0.45} ${inner * 0.70}, ${inner * 0.05} ${inner * 0.85}
      Z" fill="${FG}" />
    <!-- Reliure centrale -->
    <line x1="${inner * 0.50}" y1="${inner * 0.20}"
          x2="${inner * 0.50}" y2="${inner * 0.80}"
          stroke="${BG}" stroke-width="${inner * 0.015}" />
    <!-- Lignes de texte (gauche) -->
    <line x1="${inner * 0.15}" y1="${inner * 0.40}" x2="${inner * 0.42}" y2="${inner * 0.36}" stroke="${BG}" stroke-width="${inner * 0.012}" />
    <line x1="${inner * 0.15}" y1="${inner * 0.50}" x2="${inner * 0.42}" y2="${inner * 0.46}" stroke="${BG}" stroke-width="${inner * 0.012}" />
    <line x1="${inner * 0.15}" y1="${inner * 0.60}" x2="${inner * 0.42}" y2="${inner * 0.56}" stroke="${BG}" stroke-width="${inner * 0.012}" />
    <!-- Lignes de texte (droite) -->
    <line x1="${inner * 0.58}" y1="${inner * 0.36}" x2="${inner * 0.85}" y2="${inner * 0.40}" stroke="${BG}" stroke-width="${inner * 0.012}" />
    <line x1="${inner * 0.58}" y1="${inner * 0.46}" x2="${inner * 0.85}" y2="${inner * 0.50}" stroke="${BG}" stroke-width="${inner * 0.012}" />
    <line x1="${inner * 0.58}" y1="${inner * 0.56}" x2="${inner * 0.85}" y2="${inner * 0.60}" stroke="${BG}" stroke-width="${inner * 0.012}" />
  </g>
</svg>`;
}

async function tryWithSharp() {
  try {
    const sharp = (await import("sharp")).default;
    return sharp;
  } catch {
    return null;
  }
}

async function main() {
  const sharp = await tryWithSharp();

  const variants = [
    { name: "icon-192.png", size: 192, padding: 0.15, withBg: true },
    { name: "icon-512.png", size: 512, padding: 0.15, withBg: true },
    // Maskable : le logo doit tenir dans le cercle de safe zone (~80% du canvas)
    { name: "icon-maskable.png", size: 512, padding: 0.20, withBg: true },
    // Apple touch (utile pour iOS)
    { name: "apple-touch-icon.png", size: 180, padding: 0.15, withBg: true },
  ];

  if (sharp) {
    for (const v of variants) {
      const svg = Buffer.from(logoSVG(v.size, v.padding, v.withBg));
      await sharp(svg).png().toFile(resolve(OUT, v.name));
      console.log(`✓ ${v.name} (${v.size}×${v.size})`);
    }
  } else {
    // Fallback : on écrit les SVG directement (les navigateurs modernes acceptent SVG dans manifest)
    console.warn("⚠ sharp non installé — fallback SVG");
    for (const v of variants) {
      const svg = logoSVG(v.size, v.padding, v.withBg);
      const file = v.name.replace(".png", ".svg");
      writeFileSync(resolve(OUT, file), svg);
      console.log(`✓ ${file}`);
    }
  }
  console.log("\nIcônes générées dans public/icons/");
}

main().catch((e) => { console.error(e); process.exit(1); });
