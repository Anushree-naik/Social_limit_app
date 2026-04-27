import Foundation
import FamilyControls
import ManagedSettings
import React

/**
 * Bridges Apple's FamilyControls + ManagedSettings APIs to React Native.
 *
 * Prerequisites:
 *   1. Add the "Family Controls" capability in Xcode (requires Apple entitlement approval).
 *   2. The app must be signed with a provisioning profile that includes Family Controls.
 *   3. Import FamilyControls and ManagedSettings frameworks in the Xcode target.
 */
@objc(FamilyControlsModule)
class FamilyControlsModule: NSObject {

    private let store = ManagedSettingsStore()

    @objc
    func hasAuthorization(_ resolve: @escaping RCTPromiseResolveBlock,
                          rejecter reject: @escaping RCTPromiseRejectBlock) {
        if #available(iOS 16.0, *) {
            Task {
                let status = AuthorizationCenter.shared.authorizationStatus
                resolve(status == .approved)
            }
        } else {
            resolve(false)
        }
    }

    @objc
    func requestAuthorization(_ resolve: @escaping RCTPromiseResolveBlock,
                               rejecter reject: @escaping RCTPromiseRejectBlock) {
        if #available(iOS 16.0, *) {
            Task {
                do {
                    try await AuthorizationCenter.shared.requestAuthorization(for: .individual)
                    resolve(true)
                } catch {
                    resolve(false)
                }
            }
        } else {
            resolve(false)
        }
    }

    /**
     * presentPicker: presents the FamilyActivityPicker SwiftUI sheet.
     * Because FamilyActivityPicker is SwiftUI-only, this presents a UIHostingController.
     * Returns an array of opaque token strings (base64-encoded archived ApplicationToken).
     */
    @objc
    func presentPicker(_ resolve: @escaping RCTPromiseResolveBlock,
                       rejecter reject: @escaping RCTPromiseRejectBlock) {
        if #available(iOS 16.0, *) {
            DispatchQueue.main.async {
                // SwiftUI picker presentation is handled by FamilyActivityPickerViewController
                // (see FamilyActivityPickerViewController.swift in the same folder).
                guard let rootVC = UIApplication.shared.connectedScenes
                    .compactMap({ $0 as? UIWindowScene })
                    .first?.windows.first?.rootViewController else {
                    reject("NO_VC", "No root view controller", nil)
                    return
                }
                let pickerVC = FamilyActivityPickerViewController(onComplete: { tokens in
                    resolve(tokens)
                }, onCancel: {
                    resolve([])
                })
                rootVC.present(pickerVC, animated: true)
            }
        } else {
            resolve([])
        }
    }

    /**
     * applyShields: given an array of base64-encoded ApplicationToken data strings,
     * applies ManagedSettings shields to those applications.
     */
    @objc
    func applyShields(_ tokens: [String],
                      resolver resolve: @escaping RCTPromiseResolveBlock,
                      rejecter reject: @escaping RCTPromiseRejectBlock) {
        if #available(iOS 16.0, *) {
            let decoded: Set<ApplicationToken> = Set(tokens.compactMap { tokenString in
                guard let data = Data(base64Encoded: tokenString),
                      let token = try? NSKeyedUnarchiver.unarchivedObject(
                        ofClass: ApplicationToken.self, from: data) else {
                    return nil
                }
                return token
            })
            store.application.blockedApplications = decoded
            resolve(nil)
        } else {
            resolve(nil)
        }
    }

    /**
     * clearShields: removes all ManagedSettings shields.
     */
    @objc
    func clearShields(_ resolve: @escaping RCTPromiseResolveBlock,
                      rejecter reject: @escaping RCTPromiseRejectBlock) {
        if #available(iOS 16.0, *) {
            store.application.blockedApplications = nil
            resolve(nil)
        } else {
            resolve(nil)
        }
    }

    @objc static func requiresMainQueueSetup() -> Bool { false }
}
