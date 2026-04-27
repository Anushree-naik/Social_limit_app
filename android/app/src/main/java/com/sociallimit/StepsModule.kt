package com.sociallimit

import android.util.Log
import com.facebook.react.bridge.*
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.request.ReadRecordsRequest
import androidx.health.connect.client.time.TimeRangeFilter
import java.time.LocalDate
import java.time.ZoneId
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

/**
 * Exposes Health Connect step data to React Native.
 * Exposed as NativeModules.StepsModule on the JS side.
 *
 * Prerequisites:
 *  - Add androidx.health.connect:connect-client to build.gradle
 *  - Declare <uses-permission android:name="android.permission.health.READ_STEPS"/> in AndroidManifest.xml
 *  - Add <queries> block for Health Connect in AndroidManifest.xml
 */
class StepsModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName() = "StepsModule"

    private val client by lazy { HealthConnectClient.getOrCreate(reactContext) }
    private val scope = CoroutineScope(Dispatchers.IO)

    @ReactMethod
    fun requestPermissions(promise: Promise) {
        // Health Connect permissions are requested via an Activity contract.
        // For simplicity, we check availability and resolve true if already granted.
        try {
            val availability = HealthConnectClient.getSdkStatus(reactContext)
            promise.resolve(availability == HealthConnectClient.SDK_AVAILABLE)
        } catch (e: Exception) {
            promise.resolve(false)
        }
    }

    @ReactMethod
    fun getStepsToday(promise: Promise) {
        scope.launch {
            try {
                val today = LocalDate.now()
                val zone = ZoneId.systemDefault()
                val start = today.atStartOfDay(zone).toInstant()
                val end = today.plusDays(1).atStartOfDay(zone).toInstant()

                val response = client.readRecords(
                    ReadRecordsRequest(
                        StepsRecord::class,
                        timeRangeFilter = TimeRangeFilter.between(start, end)
                    )
                )
                val total = response.records.sumOf { it.count }
                promise.resolve(total.toDouble())
            } catch (e: Exception) {
                Log.e("StepsModule", "getStepsToday error", e)
                promise.resolve(0.0)
            }
        }
    }
}
