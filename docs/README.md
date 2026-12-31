# Documentation

Integration and product docs live **with their features** under `src/features/<feature>/docs/`. This folder keeps **cross-cutting** checklists only.

## Feature documentation

| Area                                                           | Location                                                                                                                                                                                                                                                  |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Notifications** (inbox, push, Next.js contract)              | [`src/features/notifications/docs/`](../src/features/notifications/docs/) — [integration](../src/features/notifications/docs/notifications-integration.md), [detailer / events guide](../src/features/notifications/docs/detailer-notifications-guide.md) |
| **More — delete account** (mobile + Next.js, LAN / web origin) | [`src/features/more/docs/delete-account-integration.md`](../src/features/more/docs/delete-account-integration.md)                                                                                                                                         |
| **Stripe** (checkout, portal, Connect, envs)                   | [`src/features/stripe/docs/mobile-stripe-feature-map.md`](../src/features/stripe/docs/mobile-stripe-feature-map.md)                                                                                                                                       |
| **Quotes** (inbox, send API, navigation)                       | [`src/features/quotes/docs/quotes-feature.md`](../src/features/quotes/docs/quotes-feature.md)                                                                                                                                                             |
| **Expenses** (owner charges, overview, list, table)            | [`src/features/expenses/docs/expenses-feature.md`](../src/features/expenses/docs/expenses-feature.md), [`data`](../src/features/expenses/docs/expenses-data.md)                                                                                           |

## Repo-wide (stays in `/docs`)

| Doc                                                                           | Purpose                                                             |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| [Mobile pricing & subscription](./mobile-pricing-subscription.md)             | Plans, profile fields, Pro vs Free gates, paywall cohorts, code map |
| [App launch checklist](./app-launch-todos.md)                                 | Pre–App Store progress tracker                                      |
| [Store release](./store-release.md)                                           | App Store and Play review builds, current version, bump checklist   |
| [App language (i18n)](../src/i18n/PLAN.md)                                    | English / Spanish in the mobile app — one branch, phased commits    |
| [Deploy to TestFlight](./deploy-testflight.md)                                | Ship iOS builds to internal TestFlight (EAS)                        |
| [Offline / load-error Phase 2 checklist](./offline-error-phase2-checklist.md) | Per-screen skeleton · error · retry vs inbox/quotes                 |

## Redirect

Older links to `docs/notifications.md` should use this README or [`src/features/notifications/README.md`](../src/features/notifications/README.md) instead.
