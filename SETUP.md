# Social Limit — Developer Setup

## Prerequisites

- Node.js ≥ 18
- Xcode 15+ (for iOS)
- Android Studio + JDK 17 (for Android)
- CocoaPods (`gem install cocoapods`)
- A Supabase account (free tier works)

---

## 1. Supabase backend

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. In the SQL Editor, run the contents of `supabase/migrations/001_initial_schema.sql`.
3. Copy your **Project URL** and **anon public key** from Settings → API.
4. Open `src/services/supabase.ts` and replace `YOUR_PROJECT_REF` and `YOUR_ANON_KEY`.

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
