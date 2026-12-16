# Store release

Ship a new **App Store** and **Play Store** binary. Use this when the change includes native code (new modules, `ios/` or `android/` edits, permissions, the job timer island). JavaScript-only fixes stay on [EAS Update](./eas-over-the-air-updates.md).

Internal TestFlight-only steps are in [deploy-testflight.md](./deploy-testflight.md). Version fields are explained in [VERSIONING.md](./VERSIONING.md).

---

## Current release

|                           |                                                                                                                                                                                                   |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Marketing version**     | **1.0.15** (`expo.version`, shown as ServiceLink v1.0.15)                                                                                                                                         |
| **Runtime version**       | **1.0.15** (OTA updates only install on this binary)                                                                                                                                              |
| **Previous store line**   | 1.0.14                                                                                                                                                                                            |
| **iOS bundle id**         | `com.jsanchdev.servicelinkmobile`                                                                                                                                                                 |
| **iOS build number**      | Managed on EAS (`autoIncrement`). Local seed in `Info.plist` is `50`. Next build will be **53** (51 and 52 were consumed by attempts that never queued).                                          |
| **App Store Connect app** | [6768877250](https://appstoreconnect.apple.com/apps/6768877250)                                                                                                                                   |
| **Apple team**            | `68X9PNRM6Z`                                                                                                                                                                                      |
| **Android package**       | `com.myservicelink.app`                                                                                                                                                                           |
| **Android version code**  | Managed on EAS (`autoIncrement`). Local seed in `android/app/build.gradle` is `23`. **1.0.14 version code 26** is the store build. Version codes 24 and 25 failed `npm ci` and were not uploaded. |
| **EAS project**           | `0bcb9f83-d0dc-4157-a81c-ecc3e1a069ee`                                                                                                                                                            |
| **Expo account**          | `jsanch-dev`                                                                                                                                                                                      |
| **Production channel**    | `production`                                                                                                                                                                                      |
| **Profile**               | `production` in `eas.json`                                                                                                                                                                        |

This 1.0.15 cut is the booking-link image work: new photos are shrunk before upload, and the gallery, cover, and logo use the smaller display sizes. 1.0.14 stays the previous store line.

**1.0.14 status (Dec 4, 2026)**

- Android version code **26** is building: [eacdf806](https://expo.dev/accounts/jsanch-dev/projects/servicelink-mobile/builds/eacdf806-d342-470b-83fc-22d1557c2757). Version codes 24 and 25 failed `npm ci` (EAS npm 10.9.10 was missing `typescript@5.9.3`). When this build is Finished, run the Android submit in step 4 from a terminal. Play service-account keys cannot be created with `--non-interactive`.
- iOS has not queued. The Job Timer widget (`com.jsanchdev.servicelinkmobile.JobTimerWidget`) has no App Store provisioning profile yet. Creating it needs an Apple login, so run the iOS command in step 3 from a terminal and sign in when asked. Do not let a script type the Apple ID.

---

## Where the version lives

Bump **all** of these to the same marketing / runtime string. Production builds auto-increment the iOS build number and Android version code on EAS, so do not hand-edit those for a normal release.

| What                  | Where                                                                                        |
| --------------------- | -------------------------------------------------------------------------------------------- |
| Marketing version     | `app.json` → `expo.version`                                                                  |
| Runtime version       | `app.json` → `expo.runtimeVersion`                                                           |
| npm version           | `package.json` and the two `servicelink-mobile` entries in `package-lock.json`               |
| iOS short version     | `ios/ServiceLink/Info.plist` → `CFBundleShortVersionString`                                  |
| iOS marketing version | `ios/ServiceLink.xcodeproj/project.pbxproj` → `MARKETING_VERSION` (app and Job Timer widget) |
| iOS runtime           | `ios/ServiceLink/Supporting/Expo.plist` → `EXUpdatesRuntimeVersion`                          |
| Android version name  | `android/app/build.gradle` → `versionName`                                                   |
| Android runtime       | `android/app/src/main/res/values/strings.xml` → `expo_runtime_version`                       |

Check what EAS will use for the next build numbers:

```bash
npx eas-cli build:version:get
```

---

## Release steps

From the repo root, on `main`, with a clean tree. EAS builds the last commit.

### 1. Bump the version

Follow the table above. Example: `1.0.14` → `1.0.15` in every marketing and runtime field.

### 2. Commit and push `main`

```bash
git add app.json package.json package-lock.json ios android docs
git commit -m "release 1.0.15"
git push origin main
```

### 3. Build both stores

```bash
npx eas-cli whoami
npx eas-cli build --platform android --profile production --non-interactive --no-wait
npx eas-cli build --platform ios --profile production --no-wait
```

Run the iOS command in a real terminal. It asks whether to log in to Apple. Answer yes and use the Apple ID that owns team `68X9PNRM6Z`. EAS then creates a provisioning profile for each target:

- `ServiceLink` — `com.jsanchdev.servicelinkmobile`
- `JobTimerWidget` — `com.jsanchdev.servicelinkmobile.JobTimerWidget`

They share the existing distribution certificate. `--non-interactive` cannot create the widget profile, so the first iOS build after a new native target has to be interactive.

`--no-wait` queues the builds and prints the Expo URLs. Production `autoIncrement` raises the iOS build number and Android version code on EAS even if the command fails after that step. Open the build page and wait until both are **Finished**.

### 4. Upload

```bash
npx eas-cli submit --platform ios --profile production --latest --non-interactive
npx eas-cli submit --platform android --profile production --latest --non-interactive
```

Or add `--auto-submit` to the build command in step 3 so each finished build uploads on its own.

iOS uses App Store Connect app `6768877250` (`eas.json` → `submit.production.ios.ascAppId`). Android uses the Play credentials already stored on EAS for `com.myservicelink.app`.

### 5. Start review

**Apple**

1. [App Store Connect](https://appstoreconnect.apple.com) → **ServiceLink** → the new build finishes **Processing** (often 10–30 minutes).
2. If the build says **Missing Compliance**, answer the encryption question. This app sets `ITSAppUsesNonExemptEncryption` to false.
3. **Distribution** → the **1.0.14** version → select the new build → **Add for Review** / **Submit for Review**.

**Google**

1. [Play Console](https://play.google.com/console) → **ServiceLink** → the uploaded build.
2. Send that release to review on the production track (or the track the submit used). Play review starts when the release is sent, not when the AAB finishes building.

---

## After it is approved

OTA updates for this binary must use runtime **1.0.15**:

```bash
npm run eas:update:production -- --message "What changed"
```

A later marketing version needs a new store build. It will not receive 1.0.15 updates.

---

## If a build fails

| What happened                                        | What to do                                                                                                                                                                                                                                           |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Version rejected as already used                     | Run `npx eas-cli build:version:get`, then build again. Do not reuse an iOS build number or Android version code.                                                                                                                                     |
| `npm ci` missing a package                           | The EAS image uses npm **10.9.10**. Refresh the lock with `npx npm@10.9.10 install --package-lock-only`, commit it, and build again. A newer local npm can omit peers that npm 10 still requires.                                                    |
| iOS signing, Tap to Pay, or Job Timer widget profile | Run `npx eas-cli build --platform ios --profile production` in a terminal and log in to Apple. The widget target needs its own provisioning profile. Tap to Pay stays on the app target (`com.apple.developer.proximity-reader.payment.acceptance`). |
| Android `google-services.json`                       | The production profile runs `node scripts/copyGoogleServicesForAndroidBuild.js`. The file must exist as the EAS env `GOOGLE_SERVICES_JSON`.                                                                                                          |
| Submit cannot find a build                           | Wait until the Expo build status is **Finished**, then run submit again with `--latest`.                                                                                                                                                             |
