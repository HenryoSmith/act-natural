import StoreKit
import UIKit
import WebKit

/// A full-screen web view that plays the game from the files packed inside the app.
final class GameController: UIViewController, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
    private var web: WKWebView!
    private var shop: Shop!
    private var ads: Ads!
    private let tap = UIImpactFeedbackGenerator(style: .light), thump = UIImpactFeedbackGenerator(style: .medium)
    static let night = UIColor(red: 26 / 255, green: 17 / 255, blue: 64 / 255, alpha: 1)

    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }      // one swipe near an edge steers, it doesn't leave the game

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = Self.night
        let c = WKWebViewConfiguration()
        c.setURLSchemeHandler(GameFiles(), forURLScheme: "game")
        c.mediaTypesRequiringUserActionForPlayback = []
        c.allowsInlineMediaPlayback = true
        c.userContentController.add(Weak(self), name: "shop")
        c.userContentController.add(Weak(self), name: "phone")
        c.userContentController.addUserScript(WKUserScript(source: Self.before(), injectionTime: .atDocumentStart, forMainFrameOnly: true))
        web = WKWebView(frame: view.bounds, configuration: c)
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.backgroundColor = Self.night
        web.isOpaque = false
        web.scrollView.isScrollEnabled = false
        web.scrollView.bounces = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.allowsLinkPreview = false
        web.navigationDelegate = self
        web.uiDelegate = self
        view.addSubview(web)
        shop = Shop { [weak self] in self?.tell($0) }
        ads = Ads(from: self) { [weak self] in self?.tell($0) }
        let n = NotificationCenter.default
        n.addObserver(self, selector: #selector(away), name: UIApplication.willResignActiveNotification, object: nil)
        n.addObserver(self, selector: #selector(back), name: UIApplication.didBecomeActiveNotification, object: nil)
        open()
    }

    private func open() { web.load(URLRequest(url: URL(string: "game://app/index.html")!)) }

    /// iPhones can clear a web page's storage when space runs low, so the app keeps its own copy of the player's progress and puts it back if it is ever missing.
    /// navigator.vibrate doesn't exist here either, so it is passed on to the phone's own taps.
    private static func before() -> String {
        let saved = UserDefaults.standard.string(forKey: "progress") ?? "{}"
        let quoted = String(data: try! JSONEncoder().encode([saved]), encoding: .utf8)!
        return """
        (() => { try { const o = JSON.parse(\(quoted)[0]); if (!localStorage.length) for (const k in o) localStorage.setItem(k, o[k]); } catch {} })();
        window.keepProgress = () => { const o = {}; for (const k of Object.keys(localStorage)) o[k] = localStorage.getItem(k); webkit.messageHandlers.phone.postMessage({ what: 'save', id: JSON.stringify(o) }); };
        addEventListener('load', () => { keepProgress(); setInterval(keepProgress, 20000); });
        navigator.vibrate = p => { const l = Array.isArray(p) ? p : [p]; let at = 0; l.forEach((ms, i) => { if (i % 2 === 0) setTimeout(() => webkit.messageHandlers.phone.postMessage({ what: ms >= 40 ? 'thump' : 'tap', id: '' }), at); at += ms; }); return true; };
        """
    }

    private func tell(_ event: [String: Any]) {
        guard let d = try? JSONSerialization.data(withJSONObject: event), let s = String(data: d, encoding: .utf8) else { return }
        DispatchQueue.main.async { self.web.evaluateJavaScript("window.appEvent&&appEvent(\(s));0") }
    }

    func userContentController(_ c: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let m = message.body as? [String: Any], let what = m["what"] as? String else { return }
        let id = m["id"] as? String ?? ""
        switch what {
        case "save": UserDefaults.standard.set(id, forKey: "progress")
        case "tap": tap.impactOccurred()
        case "thump": thump.impactOccurred()
        case "awake": UIApplication.shared.isIdleTimerDisabled = id == "1"      // the screen stays on during a game (stayAwake in js/play.js)
        case "load": shop.load(); ads.start()
        case "buy": shop.buy(id)
        case "restore": shop.restore()
        case "spent": shop.spent(id)
        case "ad": ads.show()
        case "adPrivacy": ads.privacy()
        case "rate": if let s = view.window?.windowScene { AppStore.requestReview(in: s) }      // Apple decides whether it really appears
        case "share": share(id)
        #if DEBUG
        case "note": SelfCheck.note(id)
        #endif
        default: break
        }
    }

    /// the phone's own share menu, with the picture the game made (js/share.js)
    private func share(_ json: String) {
        guard let o = try? JSONDecoder().decode([String: String].self, from: Data(json.utf8)), let pic = o["pic"], let comma = pic.firstIndex(of: ","),
              let data = Data(base64Encoded: String(pic[pic.index(after: comma)...])), let image = UIImage(data: data) else { return }
        let sheet = UIActivityViewController(activityItems: [image, o["say"] ?? ""], applicationActivities: nil)
        sheet.popoverPresentationController?.sourceView = view
        present(sheet, animated: true)
    }

    @objc private func away() {
        // pause a round in progress, and keep a copy of the progress
        web.evaluateJavaScript("(()=>{const b=document.getElementById('pause');if(window.game&&game.mode==='play'&&b)b.click();window.keepProgress&&keepProgress()})();0")
    }

    @objc private func back() { web.evaluateJavaScript("typeof wakeSound==='function'&&wakeSound();0") }

    /// the privacy page and your email address open in the player's own browser and mail app
    func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler done: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let u = a.request.url, u.scheme != "game", u.scheme != "about" else { return done(.allow) }
        if a.navigationType == .linkActivated { UIApplication.shared.open(u) }
        done(.cancel)
    }

    func webView(_ w: WKWebView, createWebViewWith c: WKWebViewConfiguration, for a: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let u = a.request.url { UIApplication.shared.open(u) }
        return nil
    }

    /// the phone can stop the page to free up memory while the game is in the background
    func webViewWebContentProcessDidTerminate(_ w: WKWebView) { open() }

    func webView(_ w: WKWebView, didFinish n: WKNavigation!) {
        #if DEBUG
        SelfCheck.run(on: w)
        #endif
    }
}

/// the web view holds on to its message handler for ever, so it gets a stand-in
private final class Weak: NSObject, WKScriptMessageHandler {
    weak var to: WKScriptMessageHandler?
    init(_ to: WKScriptMessageHandler) { self.to = to }
    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) { to?.userContentController(c, didReceive: m) }
}

/// hands the game its own files: game://app/js/play.js is game/js/play.js inside the app
final class GameFiles: NSObject, WKURLSchemeHandler {
    private let types = ["html": "text/html", "js": "text/javascript", "css": "text/css", "webp": "image/webp", "png": "image/png", "jpg": "image/jpeg", "woff2": "font/woff2", "mp3": "audio/mpeg"]
    func webView(_ w: WKWebView, start task: WKURLSchemeTask) {
        let url = task.request.url!, root = Bundle.main.resourceURL!.appendingPathComponent("game").standardizedFileURL
        let file = root.appendingPathComponent(url.path).standardizedFileURL
        guard file.path.hasPrefix(root.path), let data = try? Data(contentsOf: file) else {
            task.didReceive(HTTPURLResponse(url: url, statusCode: 404, httpVersion: nil, headerFields: nil)!)
            task.didFinish()
            return
        }
        let type = types[file.pathExtension] ?? "application/octet-stream"
        task.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: ["Content-Type": type.hasPrefix("text") ? type + "; charset=utf-8" : type, "Content-Length": "\(data.count)"])!)
        task.didReceive(data)
        task.didFinish()
    }
    func webView(_ w: WKWebView, stop task: WKURLSchemeTask) { }
}
