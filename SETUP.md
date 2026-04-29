# Social Limit — Developer Setup

## Prerequisites

- Node.js ≥ 18
- Xcode 15+ (for iOS)
- Android Studio + JDK 17 (for Android)
- CocoaPods (`gem install cocoapods`)
- A Supabase account (free tier works)

---

## 1. Supabase backend (Block A)

1. Go to [supabase.com](https://supabase.com) and create a new project (or open an existing one).
2. **Project URL:** Dashboard **Project overview** shows **Project URL** (or **Settings → API → Project URL**). Copy `https://xxxx.supabase.co`.
3. **Public API key:** **Settings → API → Project API keys.** Use exactly **one** of:
   - **anon `public`** (JWT starting with `eyJ…`) → set **`SUPABASE_ANON_KEY`** in `.env`, or
   - **publishable** (`sb_publishable_…`, used in newer “Connect” wizards) → set **`SUPABASE_PUBLISHABLE_KEY`** in `.env`.

   Same role for `@supabase/supabase-js`; do **not** use **service_role** in the app.

4. From the repo root, copy env template and paste your values:
   ```bash
   cp .env.example .env
   ```
   Edit `.env`: set **`SUPABASE_URL`** from step 2, then **`SUPABASE_ANON_KEY`** *or* **`SUPABASE_PUBLISHABLE_KEY`** from step 3. **Never commit `.env`** (it is gitignored).
5. **Database schema:** In **SQL Editor**, paste and run the full contents of [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql), then execute.

### Dashboard “Last Migration: No migrations”

That line refers to **CLI-managed migrations** (`supabase migration`). If you applied `001_initial_schema.sql` manually in the SQL Editor, your tables still exist — the dashboard just does not show a CLI migration record. Confirm under **Table Editor** that `profiles` and `blocked_apps` appear.

### Optional: insert test rows (API, same as the app)

Your tables use **RLS**: anonymous REST calls cannot insert. The app signs in first, then writes `blocked_apps`.

From your machine (with `.env` configured):

```bash
npm run seed:test-data
```

This script: **signs up** a throwaway user (trigger creates **`profiles`**), **signs in**, then **POSTs** one row to **`blocked_apps`**.

If sign-in fails with **Email not confirmed**, either:

- **Authentication → Providers → Email**: turn off **Confirm email** for local dev, or  
- **Authentication → Users**: open the user → **Confirm** / verify, then run the script again.

Supabase may **rate-limit** signup emails if you run it many times; wait a few minutes or use the dashboard to add a user manually (see below).

### Manual test data (dashboard only)

1. **Authentication → Users** → **Add user** (email + password). Confirm the user if your project requires it.  
2. **Table Editor → `profiles`** — should show a row for that user (created by the `handle_new_user` trigger).  
3. **Table Editor → `blocked_apps`** → **Insert** — set **`user_id`** to that user’s UUID, **`device_id`** e.g. `manual-test`, **`platform`** `ios` or `android`, plus **`app_identifier`** / **`app_display_name`**.

### Verify the connection

1. Restart Metro so `.env` is picked up: `npx react-native start --reset-cache`.
2. Run the app and watch Metro logs: you should see **`[SocialLimit] Supabase: Connected (200)`** when `.env` is valid. If you see the placeholder warning or ping failure, fix `.env` or paths.
3. Optional: **SQL Editor** → `select now();` — confirms the database responds.
4. Optional: **Authentication → Users** — sign up once from the app and confirm a user row appears.

### Supabase / Realtime: `Cannot assign to property 'protocol'`

Hermes makes `URL.protocol` read-only; Supabase Realtime adjusts the URL for WebSockets and needs a browser-like `URL`. The app loads **`react-native-url-polyfill`** first in [`index.js`](index.js). If you still see this error, ensure nothing imports `./src/services/supabase` before that polyfill runs.

---


## 2. Install JS dependencies

```bash
npm install
```

---

## 3. iOS setup

```bash
cd ios
bundle install       # only needed once
bundle exec pod install
cd ..
```

### Capabilities to add in Xcode

- Open `ios/SocialLimit.xcworkspace` in Xcode.
- **HealthKit**: Signing & Capabilities → + → HealthKit. Add `NSHealthShareUsageDescription` to `Info.plist`.
- **Family Controls**: Signing & Capabilities → + → Family Controls.  
  ⚠️  This requires **Apple approval**. Submit a request at [developer.apple.com/contact/request/family-controls-distribution](https://developer.apple.com/contact/request/family-controls-distribution).

### Run on iOS simulator

```bash
npx react-native run-ios
```

> Note: HealthKit and FamilyControls do not work on simulators. Use a real device for full testing.

---

## 4. Android setup

### Permissions to add in `android/app/src/main/AndroidManifest.xml`

```xml
<!-- Health Connect -->
<uses-permission android:name="android.permission.health.READ_STEPS"/>

<!-- Accessibility Service for app blocking -->
<uses-permission android:name="android.permission.BIND_ACCESSIBILITY_SERVICE"/>

<!-- Internet for Supabase -->
<uses-permission android:name="android.permission.INTERNET"/>

<!-- Declare Health Connect package query -->
<queries>
  <package android:name="com.google.android.apps.healthdata"/>
</queries>
```

### Register native modules in `MainApplication.kt`

Add `SocialLimitPackage()` to the `getPackages()` list:

```kotlin
override fun getPackages(): List<ReactPackage> =
    PackageList(this).packages.apply {
        add(SocialLimitPackage())
    }
```

### Register the Accessibility Service in `AndroidManifest.xml`

```xml
<service
    android:name=".BlockerAccessibilityService"
    android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE"
    android:exported="true">
  <intent-filter>
    <action android:name="android.accessibilityservice.AccessibilityService"/>
  </intent-filter>
  <meta-data
      android:name="android.accessibilityservice"
      android:resource="@xml/accessibility_service_config"/>
</service>
```

Create `android/app/src/main/res/xml/accessibility_service_config.xml`:

```xml
<?xml version="1.0" encoding="utf-8"?>
<accessibility-service xmlns:android="http://schemas.android.com/apk/res/android"
    android:accessibilityEventTypes="typeWindowStateChanged"
    android:accessibilityFeedbackType="feedbackGeneric"
    android:accessibilityFlags="flagReportViewIds"
    android:canRetrieveWindowContent="true"
    android:description="@string/accessibility_service_description"
    android:notificationTimeout="100"/>
```

### Add Health Connect dependency to `android/app/build.gradle`

```gradle
implementation "androidx.health.connect:connect-client:1.1.0-rc01"
```

### Run on Android

```bash
npx react-native run-android
```

---

## 5. Project structure

```
src/
  screens/         All UI screens
  navigation/      React Navigation stack
  services/        Supabase auth, blocked apps, steps, enforcement, notifications
  store/           Zustand global state
  hooks/           useDailyProgress polling hook
  components/      ProgressRing and shared UI
  native/          TS interfaces for iOS/Android native modules
  types/           Shared TypeScript types

android/app/src/main/java/com/sociallimit/
  StepsModule.kt                    Health Connect bridge
  BlockerModule.kt                  Accessibility blocker bridge
  BlockerAccessibilityService.kt    Foreground app monitor
  SocialLimitPackage.kt             RN package registration

ios/SocialLimit/NativeModules/
  FamilyControlsModule.swift        Screen Time / ManagedSettings bridge
  FamilyControlsModule.m            Obj-C bridge header
  FamilyActivityPickerViewController.swift  SwiftUI picker wrapper

supabase/migrations/
  001_initial_schema.sql            Profiles + blocked_apps tables + RLS
```
