import GoogleMobileAds
import UIKit
import UserMessagingPlatform

/// Adverts the player chooses to watch for a reward (Google AdMob). There are no others. Where the law asks for it, consent comes first.
/// The app never asks to track the player across other apps.
@MainActor
final class Ads: NSObject, FullScreenContentDelegate {
    private let tell: ([String: Any]) -> Void
    private weak var host: UIViewController?
    private var ad: RewardedAd?
    private var loadedAt = Date.distantPast
    private var asked = false, started = false, loading = false, earned = false, misses = 0

    init(from host: UIViewController, tell: @escaping ([String: Any]) -> Void) { self.host = host; self.tell = tell }

    func start() {
        guard !asked else { return ready() }
        asked = true
        ConsentInformation.shared.requestConsentInfoUpdate(with: RequestParameters()) { [weak self] _ in
            Task { @MainActor in
                guard let self, let host = self.host else { return }
                try? await ConsentForm.loadAndPresentIfRequired(from: host)
                self.begin()
            }
        }
        begin()      // already answered on an earlier day
    }

    private func begin() {
        if ConsentInformation.shared.privacyOptionsRequirementStatus == .required { tell(["type": "adPrivacy"]) }
        guard !started, ConsentInformation.shared.canRequestAds else { return }
        started = true
        MobileAds.shared.requestConfiguration.maxAdContentRating = .parentalGuidance
        MobileAds.shared.start { [weak self] _ in Task { @MainActor in self?.fetch() } }
    }

    private func ready() { tell(["type": "adReady", "ready": ad != nil]) }

    private func fetch() {
        guard !loading, ad == nil else { return }
        loading = true
        let unit = Bundle.main.object(forInfoDictionaryKey: "RewardedAdUnit") as? String ?? ""
        RewardedAd.load(with: unit, request: Request()) { [weak self] got, _ in
            Task { @MainActor in
                guard let self else { return }
                self.loading = false
                self.ad = got
                got?.fullScreenContentDelegate = self
                self.ready()
                if got != nil {
                    self.misses = 0
                    self.loadedAt = Date()
                    self.after(55 * 60) { if self.ad === got { self.ad = nil; self.ready(); self.fetch() } }      // an advert is only good for an hour
                } else {
                    self.misses += 1
                    self.after(min(600, 20 * pow(2, Double(min(self.misses, 5))))) { self.fetch() }
                }
            }
        }
    }

    private func after(_ s: Double, _ run: @escaping @MainActor () -> Void) { Task { @MainActor in try? await Task.sleep(nanoseconds: UInt64(s * 1e9)); run() } }

    func show() {
        guard let now = ad, let host else { tell(["type": "adDone", "got": false]); return fetch() }
        earned = false
        now.present(from: host) { [weak self] in self?.earned = true }
    }

    private func done(_ got: Bool) { ad = nil; tell(["type": "adDone", "got": got]); fetch() }

    nonisolated func adDidDismissFullScreenContent(_ a: FullScreenPresentingAd) { Task { @MainActor in self.done(self.earned) } }
    nonisolated func ad(_ a: FullScreenPresentingAd, didFailToPresentFullScreenContentWithError e: Error) { Task { @MainActor in self.done(false) } }

    func privacy() {
        guard let host else { return }
        Task { try? await ConsentForm.presentPrivacyOptionsForm(from: host); begin() }
    }
}
