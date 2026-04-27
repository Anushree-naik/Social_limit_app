package com.sociallimit

import android.accessibilityservice.AccessibilityService
import android.content.Intent
import android.provider.Settings
import android.text.TextUtils
import android.util.Log
import com.facebook.react.bridge.*
import com.facebook.react.modules.core.DeviceEventManagerModule

/**
 * Exposes Android app-blocking (Accessibility Service based) to React Native.
 * Exposed as NativeModules.BlockerModule on the JS side.
 *
 * The companion BlockerAccessibilityService monitors foreground app changes
 * and shows a blocking overlay when a restricted package is detected.
 */
class BlockerModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName() = "BlockerModule"

    companion object {
        /** Shared in-memory set of blocked package names. */
        var blockedPackages: Set<String> = emptySet()
    }

    @ReactMethod
    fun hasAccessibilityPermission(promise: Promise) {
        promise.resolve(isAccessibilityServiceEnabled())
    }

    @ReactMethod
    fun openAccessibilitySettings(promise: Promise) {
        try {
            val intent = Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            reactContext.startActivity(intent)
            promise.resolve(false) // User needs to toggle manually; resolve false, caller re-checks
        } catch (e: Exception) {
            promise.reject("ERROR", e)
        }
    }

    @ReactMethod
    fun blockPackages(packages: ReadableArray, promise: Promise) {
        val set = mutableSetOf<String>()
        for (i in 0 until packages.size()) {
            packages.getString(i)?.let { set.add(it) }
        }
        blockedPackages = set
        Log.d("BlockerModule", "Blocking ${set.size} packages: $set")
        promise.resolve(null)
    }

    @ReactMethod
    fun unblockAll(promise: Promise) {
        blockedPackages = emptySet()
        Log.d("BlockerModule", "All packages unblocked")
        promise.resolve(null)
    }

    private fun isAccessibilityServiceEnabled(): Boolean {
        val service = "${reactContext.packageName}/${BlockerAccessibilityService::class.java.canonicalName}"
        val enabledServices = Settings.Secure.getString(
            reactContext.contentResolver,
            Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
        ) ?: return false
        return enabledServices.split(':').any { it.equals(service, ignoreCase = true) }
    }
}
