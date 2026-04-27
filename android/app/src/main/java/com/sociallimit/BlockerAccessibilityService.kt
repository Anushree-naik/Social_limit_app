package com.sociallimit

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.AccessibilityServiceInfo
import android.content.Intent
import android.view.accessibility.AccessibilityEvent
import android.util.Log

/**
 * Accessibility Service that monitors foreground app changes.
 * When a blocked package comes to the foreground, it redirects the
 * user back to the home screen and sends them to the Social Limit app.
 *
 * Registration: declare this service in AndroidManifest.xml with
 * android.permission.BIND_ACCESSIBILITY_SERVICE and the accessibility
 * config XML (res/xml/accessibility_service_config.xml).
 */
class BlockerAccessibilityService : AccessibilityService() {

    override fun onServiceConnected() {
        serviceInfo = AccessibilityServiceInfo().apply {
            eventTypes = AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED
            feedbackType = AccessibilityServiceInfo.FEEDBACK_GENERIC
            flags = AccessibilityServiceInfo.FLAG_REPORT_VIEW_IDS
            notificationTimeout = 100
        }
        Log.d("BlockerService", "Accessibility Service connected")
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        if (event?.eventType != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) return
        val pkg = event.packageName?.toString() ?: return

        // Ignore system UI and our own app
        if (pkg == packageName || pkg == "com.android.systemui") return

        if (BlockerModule.blockedPackages.contains(pkg)) {
            Log.d("BlockerService", "Blocked app detected: $pkg — redirecting home")
            performGlobalAction(GLOBAL_ACTION_HOME)

            // Bring Social Limit to the foreground so user sees their progress
            val launchIntent = packageManager.getLaunchIntentForPackage(packageName)
            launchIntent?.let {
                it.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
                startActivity(it)
            }
        }
    }

    override fun onInterrupt() {
        Log.d("BlockerService", "Accessibility Service interrupted")
    }
}
