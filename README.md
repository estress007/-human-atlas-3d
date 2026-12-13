# Human Atlas 3D — Anatomy & Physiology Explorer

An interactive 3D human anatomy and physiology explorer built with React, Three.js, shadcn/ui, and an Android WebView wrapper. Explore the **BodyParts3D 4.0** adult male reference across **2,234 individually selectable meshes**, **15 anatomical systems**, and **3,432 named concepts**, alongside real-time physiology animations, deep organ inspection, and webcam hand-gesture controls.

Maintained and extended by **Shivdatt Kumar** ([Email](mailto:iamshivdattkumar@gmail.com) · [LinkedIn](https://www.linkedin.com/in/shivdatt-kumar-1b1361434?utm_source=share_via&utm_content=profile&utm_medium=member_android)), built on top of the open-source [Human Atlas](https://github.com/ashemag/human-atlas) project by **ashemag**.

---

## Features

- **Interactive 3D Anatomy**: Orbit, pan, zoom, switch camera presets (`¾`, `F`, `S`, `B`), auto-rotate, and tap any structure to inspect it.
- **System Layers & Presets**: Toggle any of the 15 anatomical systems or switch quickly between **All**, **Skeleton**, and **Organs** presets.
- **Exploded Inventory**: Smoothly separate visible structures from assembled anatomy into a non-overlapping 2D/3D spatial inventory.
- **Search & Isolate**: Search 3,432 FMA concepts by name or source ID (`/`) and isolate structures with camera framing.
- **Live Physiology Simulations**: Real-time particle visualizations for **Cardiovascular** (arterial/venous flow and heartbeat), **Respiratory** (O₂/CO₂ breathing cycle), and **Nervous** (neural signal pulses) modes, plus **X-ray Ghost Mode**.
- **Inside View (Organ Inspector)**: Detailed **Layers**, **Cells**, and **Mechanism** breakdowns for major organs (Heart, Lung, Kidney, Brain, Stomach, Liver).
- **Hand Gesture Control**: Optional webcam-based skin/motion tracking for hands-free rotation, zoom, and explode control (requires a secure HTTPS/app context and camera permission).
- **Android App & Offline Support**: Packaged Android WebView app (`android/`) serving local bundled assets over `WebViewAssetLoader` (`https://appassets.androidplatform.net/`), plus standalone `dist/index.html` offline folder fallback.

---

## Run Locally (Web)

Requires **Node.js 22.13** or newer. No API keys or accounts are needed.

```sh
npm ci
npm run dev
```

Open `http://localhost:3016`.

To build the static production site into `dist/`:

```sh
npm run build
```

> **Note on opening `dist/index.html` directly (`file://`)**: Modern browsers block automatic `fetch()` calls over `file://` due to CORS restrictions. You can either run `npm run dev` / `npx vite preview`, or open `dist/index.html` and click **Select models folder** to load the `dist/models/` directory offline.

---

## Build Android APK

The Android wrapper lives in `android/` and serves the built web bundle offline via `androidx.webkit.WebViewAssetLoader`.

1. Build the web bundle first:
   ```sh
   npm run build
   ```
2. Sync `dist/` into `android/app/src/main/assets/www/` (copying `.bin` model chunks without `.bin.gz` duplicates and stripping `gzip` fields from Android's `atlas.json` copy so AAPT2 asset merging stays conflict-free).
3. Build the debug APK:
   ```sh
   cd android
   ./gradlew assembleDebug   # or `gradle assembleDebug` with your local Android SDK
   ```
   Output APK: `android/app/build/outputs/apk/debug/app-debug.apk`.

---

## Validate

```sh
npm run check
npx oxlint app/ web/
node scripts/validate-atlas.mjs
node scripts/validate-interactions.mjs
npm run build
```

Validation covers TypeScript compilation, lint rules, binary mesh buffer integrity, concept memberships, non-overlapping exploded layouts at desktop and mobile aspect ratios, search/inspection tool contracts, and tap-versus-drag pointer handling.

---

## How It Works

Geometry is merged into per-system batches while per-part GPU data textures (`partState` and `selectionState`) control visibility, explosion offsets, X-ray ghosting, Fresnel rim lighting, and pulsing selection highlights without thousands of separate draw calls. Component geometry is retained off-scene for accurate raycast picking.

Optional WebMCP tools (`find_anatomy` and `inspect_anatomical_structure`) expose search and inspection in compatible browsers while keeping the full UI self-contained.

---

## Rebuilding Geometry (Optional)

The repository already includes browser-ready geometry in `public/models/`. Rebuilding it is optional: obtain the official BodyParts3D 4.0 OBJ archive and English metadata tables, prepare the joined concepts and display-system mappings, run `scripts/convert-anatomy.py`, then `node scripts/optimize-anatomy.mjs` and `node scripts/compress-models.mjs`. Simplification uses a 0.2% relative error limit per structure.

---

## Deploy (Vercel / Static Host)

Import this repository into Vercel as a Vite project. The included `vercel.json` configures `npm ci`, `npm run build`, and `dist` as the output directory. It can also be deployed to any static host.

---

## Credits, Attribution & Licenses

To ensure transparent open-source compliance, all code, dataset, and dependency credits are documented across [LICENSE](LICENSE), [NOTICE](NOTICE), and [public/ATTRIBUTION.md](public/ATTRIBUTION.md):

1. **Fork Author & Android App**: **Shivdatt Kumar**
   - Email: `iamshivdattkumar@gmail.com`
   - LinkedIn: [shivdatt-kumar-1b1361434](https://www.linkedin.com/in/shivdatt-kumar-1b1361434?utm_source=share_via&utm_content=profile&utm_medium=member_android)
   - Added live physiology particle simulations, X-ray ghosting & Fresnel shader effects, deep organ inspector, hand-gesture controls, standalone `file://`/IIFE support, and the Android WebView application.
2. **Original Upstream Project**: Derived from [ashemag/human-atlas](https://github.com/ashemag/human-atlas) (`Copyright (c) 2026 ashemag`), licensed under the [MIT License](LICENSE).
3. **3D Anatomy Dataset (CC BY 4.0)**: Uses **BodyParts3D 4.0** (adult male reference anatomy), © **The Database Center for Life Science (DBCLS)**, licensed under **Creative Commons Attribution 4.0 International (CC BY 4.0)**. See [public/ATTRIBUTION.md](public/ATTRIBUTION.md) for dataset links, citation (Mitsuhashi et al., 2009), and full adaptation notes. When redistributing the anatomy data, preserve its CC BY 4.0 attribution.
4. **Third-Party Dependencies**: React, Three.js, Base UI, shadcn/ui, Lucide Icons, Tailwind CSS, `meshoptimizer`, Vite, TypeScript, and AndroidX libraries retain their respective open-source licenses (see [NOTICE](NOTICE)).

### Educational Disclaimer

This software and its 3D models are provided strictly for **educational and exploratory reference**. It is **not** a medical, diagnostic, clinical, or surgical tool.
