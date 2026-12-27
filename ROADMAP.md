# The Supplier — Future Roadmap & Ideas (v2+)

Ideas captured for future iterations of **The Supplier**. These are intentionally deferred from v1 to keep the initial release focused and lightweight.

---

## 1. Built-in Visual Themes
- Offer a small, curated set of built-in tabletop & UI themes alongside the default **Blue Felt Tabletop** — e.g., **Light**, **Dark**, **Parchment**, **Leather**, and **Green Felt** (no complex custom theme builder needed).
- **Architecture note:** `src/index.css` already uses CSS custom properties under `[data-theme="blue-felt"]`, so adding new themes mostly requires defining additional `[data-theme="..."]` token blocks and a simple theme switcher persisted in `localStorage`.

## 2. Kingdom-Only Export / Import & Recommended Kingdoms Library
- Support exporting and importing **individual kingdoms or selected kingdom lists** without including personal Collections or House Rules presets — making it easy to share a fun kingdom with a friend.
- Use the same lightweight kingdom format to optionally bundle or import a curated library of **official rulebook Recommended Kingdoms** (per expansion and expansion pairs) for quick browsing and table setup.

## 3. Cloud Sync / Easy Cross-Device Sharing
- Explore an optional cloud storage backend (e.g., Supabase, Firebase, or CloudKit/iCloud if ever wrapped natively) so Collections, House Rules, and Saved Kingdoms sync effortlessly between iPad, iPhone, and Mac — and so shared kingdoms can be sent via link.
- **Trade-offs to evaluate:** Introduces authentication/user management, external data hosting, privacy considerations, and ongoing service limits vs. the current zero-backend, offline-first GitHub Pages model.

## 4. Preference-Guided Generation Using Good / Bad Kingdom Ratings
- Explore using saved **`Good`** and **`Bad`** kingdom ratings to optionally influence future random generation (e.g., reducing overlap with `Bad` kingdoms, avoiding card combinations that repeatedly appeared in `Bad` games, or softly weighting cards/synergies from `Good` kingdoms).
- **Opt-in toggle:** Keep this strictly optional (a toggle in House Rules or on the Table) so players can choose between preference-guided rolls and purely unbiased random rolls at any time.
