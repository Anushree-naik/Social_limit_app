import SwiftUI
import FamilyControls
import UIKit

/**
 * UIHostingController wrapper that presents FamilyActivityPicker.
 * After the user selects apps, it encodes each ApplicationToken as base64
 * and calls the onComplete callback with the array of strings.
 */
@available(iOS 16.0, *)
class FamilyActivityPickerViewController: UIHostingController<FamilyPickerView> {

    init(onComplete: @escaping ([String]) -> Void, onCancel: @escaping () -> Void) {
        let view = FamilyPickerView(onComplete: onComplete, onCancel: onCancel)
        super.init(rootView: view)
        modalPresentationStyle = .formSheet
    }

    @MainActor required dynamic init?(coder aDecoder: NSCoder) {
        fatalError("init(coder:) not supported")
    }
}

@available(iOS 16.0, *)
struct FamilyPickerView: View {
    @State private var selection = FamilyActivitySelection()
    let onComplete: ([String]) -> Void
    let onCancel: () -> Void

    var body: some View {
        NavigationView {
            FamilyActivityPicker(selection: $selection)
                .navigationTitle("Choose Apps to Block")
                .navigationBarTitleDisplayMode(.inline)
                .toolbar {
                    ToolbarItem(placement: .cancellationAction) {
                        Button("Cancel") { onCancel() }
                    }
                    ToolbarItem(placement: .confirmationAction) {
                        Button("Done") {
                            let tokens = selection.applicationTokens.compactMap { token -> String? in
                                guard let data = try? NSKeyedArchiver.archivedData(
                                    withRootObject: token, requiringSecureCoding: true)
                                else { return nil }
                                return data.base64EncodedString()
                            }
                            onComplete(tokens)
                        }
                    }
                }
        }
    }
}
