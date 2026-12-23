# Nasazení (Deployment)

> **Důležité:** Skenování zadní kamerou (`navigator.mediaDevices.getUserMedia`) a Service Worker vyžadují zabezpečené připojení **HTTPS** (výjimkou je pouze lokální `localhost`).

## Vercel (doporučeno)

```bash
npx vercel --prod
```

Nebo propojte repozitář na [vercel.com](https://vercel.com):
- **Framework Preset**: Vite
- **Build Command**: `npm run build`
- **Output Directory**: `dist`

## Netlify

1. Připojte GitHub repozitář na [netlify.com](https://www.netlify.com).
2. Nastavte **Build command**: `npm run build` a **Publish directory**: `dist`.

## GitHub Pages

1. Pokud nasazujete do podcesty repozitáře, nastavte v `vite.config.ts` volbu `base: '/CardHolder/'`.
2. Zkompilujte `npm run build` a publikujte obsah složky `dist/` přes GitHub Actions (`actions/deploy-pages`).
