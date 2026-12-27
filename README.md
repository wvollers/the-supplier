# The Supplier — Dominion Kingdom Picker

An offline-first Progressive Web App (PWA) for picking balanced, randomized **Dominion** kingdoms at the game table — built for iPadOS, iOS, and macOS with a blue felt tabletop theme.

## Features
- **Complete Official Catalog:** All 16 official Dominion expansions (1st & 2nd Editions deduplicated cleanly), Promo cards & events, and all 193 Landscapes (Events, Landmarks, Projects, Ways, Traits, Allies, and Prophecies).
- **Independent Presets:** Mix any **Expansion Set** (box & promo collection) with any **House Rules** preset.
- **Hard & Soft Constraint Solver:** Unbiased randomized generation obeying **Required (Hard)** rules, relaxing **Preferred (Soft)** rules gracefully with clear badges, and explaining impossible rule conflicts upfront.
- **Full Official Setup Support:** Automatically resolves Young Witch (Bane), Way of the Mouse, Ferryman, Riverboat, Approaching Army, Druid's 3 Boons, Obelisk & Trait targets, Allies (for Liaisons), Prophecies (for Omens), Platinum/Colony & Shelters rules (`Official Rules`, `Always`, or `Never`), and compiles a tap-to-check **Setup Checklist**.
- **Saved Kingdoms Archive:** Finalize and store kingdoms with **Good / Bad / Unrated** ratings, custom names, notes, search, and 1-tap **Load onto Table**.
- **Offline-First & Portable:** Saves automatically to `localStorage`, caches offline via Service Worker, and supports **JSON Export/Import** to move presets and saved kingdoms between devices.

---

## Running Locally on Your Mac

```bash
npm install
npm run dev
```

Open `http://localhost:5173/` in Safari or Chrome.

Run tests or create a production build:

```bash
npm test
npm run build
```

---

## Deploying Free to GitHub Pages

1. Create a new repository on [GitHub](https://github.com/new) named `the-supplier` (public or private with Pages enabled; free public repos include GitHub Pages at \$0).
2. Connect your local project and push to `main`:
   ```bash
   git branch -M main
   git remote add origin https://github.com/<YOUR-USERNAME>/the-supplier.git
   git push -u origin main
   ```
3. In your GitHub repository, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
4. The included workflow (`.github/workflows/deploy.yml`) will automatically run all unit tests, build the PWA, and publish it to:
   `https://<YOUR-USERNAME>.github.io/the-supplier/`

---

## Installing on Your iPad Home Screen

1. Open your GitHub Pages URL in **Safari** on your iPad.
2. Tap the **Share** button (square with upward arrow).
3. Tap **Add to Home Screen** and confirm **The Supplier**.
4. Launch **The Supplier** from your Home Screen — it runs full-screen and works completely **offline**!

---

## Future Ideas

Planned enhancements for future releases are tracked in [ROADMAP.md](./ROADMAP.md).

