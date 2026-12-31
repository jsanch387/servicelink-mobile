# App language (English / Spanish)

One branch for the whole mobile-app translation: `cursor/app-spanish-i18n-ed60`. Work lands as **sequential phase commits** on that branch so the diff stays reviewable. This is the iPhone/Android app only — not the web app, not customer SMS/email/push.

The public booking-page Spanish toggle (More → Booking page) is a different product. Do not reuse `public_booking_locales` for the owner app language.

## Rules

- Repeated UI words (`Done`, `Cancel`, `Save`, `Try again`, …) live in `common.*` — **one key, one Spanish string**. Screens call the shared key.
- Unique sentences stay in a feature namespace (`home`, `bookings`, `more`, …).
- Same English word, different meaning → a second key.
- `APP_LANGUAGE_SWITCH_ENABLED` is on after Phase 2. Missing keys fall back to English. Phase 5 covers native permission strings, Live Activity copy, Stripe Terminal locale, and store listing paste copy.
- Spanish copy is longer. Label + chevron rows must keep `flexDirection: 'row'` on a `View`, not on `Pressable` (`SettingsNavRow` pattern).

## Phases (same branch)

| Phase                  | What                                                                                                                                                                                  | Commit style |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| **0 — Foundation**     | `i18next` + `react-i18next` + `expo-localization`, `I18nProvider`, persist language, `en.json` / `es.json`, `common.*` keys, tests. Language picker **not** shown. App stays English. | Done         |
| **1 — App shell**      | Bottom tabs, More menu, stack headers, shared buttons via `common.*`.                                                                                                                 | Done         |
| **2 — Daily driver**   | Auth, onboarding, Home, Bookings, Customers. Then turn on the Account language picker.                                                                                                | Done         |
| **3 — Money**          | Payments, quotes, invoices, Tap to Pay, expenses, subscriptions.                                                                                                                      | Done         |
| **4 — Rest of More**   | Services, availability, booking-page **editor in the app**, marketing, team, reviews, assistant, help.                                                                                | Done         |
| **5 — Native / store** | Live Activity, permission strings, Stripe Terminal locale, App Store listing. Needs a native rebuild (OTA cannot update Info.plist).                                                  | Done         |

## Layout

- `src/i18n/` — provider, storage, resolve, JSON catalogs
- `src/i18n/locales/en.json` and `es.json` — nested by namespace (`common`, `tabs`, `more`, …)
- `src/i18n/native/` — Info.plist / Play permission strings for Expo `locales` (also copied into `ios/` and `android/`)
- `src/i18n/store-listing/` — App Store / Play listing copy to paste in the consoles
- Account language row (Phase 2): `SettingsNavRow` / `ValueNavRow` inside `SettingsSection`

## Out of scope (this app)

- myservicelink.app / owner web dashboard
- Public booking website (already has its own Spanish)
- Server-authored SMS, receipt email, push bodies
