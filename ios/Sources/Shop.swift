import StoreKit

/// App Store payments. Map packs and the Crown are bought once and kept. Space Cash is used up, so it can be bought again. js/shop.js is the other half.
@MainActor
final class Shop {
    /// these have to match the products made in App Store Connect, and the names in js/menus.js and js/shop.js
    private let ids = ["pack_horror", "pack_neon", "pack_time", "pack_show", "pack_snow", "pack_mega", "cash_small", "cash_medium", "cash_large", "hat_crown"]
    private let tell: ([String: Any]) -> Void
    private var products: [String: Product] = [:]
    private var waiting: [String: Transaction] = [:]      // Space Cash the game hasn't said it received yet
    private var watcher: Task<Void, Never>?

    init(tell: @escaping ([String: Any]) -> Void) { self.tell = tell }

    func load() {
        // payments that finish later: a parent approving one, a refund, or one interrupted by a crash
        if watcher == nil { watcher = Task { for await r in Transaction.updates { if case .verified(let t) = r { await deliver(t, fresh: t.revocationDate == nil) }; await owned() } } }
        Task {
            if let found = try? await Product.products(for: ids), !found.isEmpty {
                for p in found { products[p.id] = p }
                tell(["type": "products", "items": found.map { ["id": $0.id, "price": $0.displayPrice] }])
            }
            for await r in Transaction.unfinished { if case .verified(let t) = r { await deliver(t, fresh: false) } }
            await owned()
        }
    }

    func buy(_ id: String) {
        guard let p = products[id] else { return tell(["type": "failed"]) }
        Task {
            do {
                switch try await p.purchase() {
                case .success(.verified(let t)): await deliver(t, fresh: true)
                case .success(.unverified): tell(["type": "failed"])
                case .pending: tell(["type": "pending"])
                case .userCancelled: tell(["type": "cancelled"])
                @unknown default: tell(["type": "failed"])
                }
            } catch { tell(["type": "failed"]) }
        }
    }

    /// Space Cash goes to the game first and is only marked as finished once the game says it arrived, so a crash can't lose it
    private func deliver(_ t: Transaction, fresh: Bool) async {
        if t.productID.hasPrefix("cash_") {
            let token = "ios\(t.id)"
            waiting[token] = t
            tell(["type": "cash", "id": t.productID, "token": token])
        } else {
            if fresh { tell(["type": "bought", "id": t.productID]) }
            await t.finish()
        }
    }

    func spent(_ token: String) {
        guard let t = waiting.removeValue(forKey: token) else { return }
        Task { await t.finish() }
    }

    func restore() {
        Task {
            do { try await AppStore.sync(); await owned() } catch { tell(["type": "failed"]) }
        }
    }

    private func owned() async {
        var have: [String] = []
        for await r in Transaction.currentEntitlements { if case .verified(let t) = r, t.revocationDate == nil, t.productID.hasPrefix("pack_") || t.productID.hasPrefix("hat_") { have.append(t.productID) } }
        tell(["type": "owned", "ids": have])
    }
}
