# Icônes PWA

Place ici 3 fichiers PNG :
- `icon-192.png` — 192×192, fond opaque
- `icon-512.png` — 512×512, fond opaque
- `icon-maskable.png` — 512×512, **safe zone** au centre (le reste sera rogné)

## Génération rapide
Soit avec **PWA Asset Generator** :
```bash
npx pwa-asset-generator logo.png ./public/icons --background "#fef7ec" --padding "10%"
```

Ou avec [maskable.app](https://maskable.app/editor) pour le maskable.

> Pour le pilote, tu peux partir d'un emoji 📚 placé sur fond orange (#d96416).
