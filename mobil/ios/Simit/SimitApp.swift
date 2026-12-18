import SwiftUI
import WebKit

@main
struct SimitApp: App {
    var body: some Scene {
        WindowGroup {
            OyunEkrani().ignoresSafeArea().statusBarHidden()
                .persistentSystemOverlays(.hidden)
        }
    }
}

struct OyunEkrani: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> Oyun { Oyun() }
    func updateUIViewController(_ controller: Oyun, context: Context) {}
    static func dismantleUIViewController(_ controller: Oyun, coordinator: ()) {
        controller.web.configuration.userContentController.removeScriptMessageHandler(forName: "simit")
    }
}

final class Oyun: UIViewController, WKScriptMessageHandler, WKNavigationDelegate {
    let web = WKWebView()
    private let kapak = UIImageView()
    private let dizin = Bundle.main.resourceURL!.appendingPathComponent("www", isDirectory: true)
    private let darbe = UIImpactFeedbackGenerator(style: .light)

    override func loadView() {
        web.configuration.userContentController.add(self, name: "simit")
        web.navigationDelegate = self
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.bounces = false
        web.isOpaque = false
        web.backgroundColor = UIColor(red: 0.08, green: 0.62, blue: 0.91, alpha: 1)
        web.allowsLinkPreview = false
        view = web
        // Başlangıç görseli, WebKit düğmeleri hazırlayıncaya kadar görünür.
        kapak.backgroundColor = web.backgroundColor
        kapak.isUserInteractionEnabled = true
        web.addSubview(kapak)
        NotificationCenter.default.addObserver(self, selector: #selector(duraklat),
            name: UIApplication.willResignActiveNotification, object: nil)
        NotificationCenter.default.addObserver(self, selector: #selector(uyandir),
            name: UIApplication.didBecomeActiveNotification, object: nil)
        ac()
    }
    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        guard kapak.superview != nil, !web.bounds.isEmpty else { return }
        let dikey = web.bounds.height >= web.bounds.width
        if kapak.image == nil || dikey != (kapak.bounds.height >= kapak.bounds.width) {
            let ad = dikey ? "dikey.webp" : "bogaz.webp"
            kapak.image = UIImage(contentsOfFile: dizin.appendingPathComponent(ad).path)
        }
        kapak.frame = web.bounds
        web.bringSubviewToFront(kapak)
    }
    private func ac() {
        web.accessibilityElementsHidden = true
        if kapak.superview == nil { web.addSubview(kapak) }
        web.loadFileURL(dizin.appendingPathComponent("index.html"), allowingReadAccessTo: dizin)
    }
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        kapak.removeFromSuperview()
        kapak.image = nil
        web.accessibilityElementsHidden = false
    }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { ac() }
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        let url = action.request.url
        decisionHandler(url?.isFileURL == true && url?.lastPathComponent == "index.html" ? .allow : .cancel)
    }
    @objc private func uyandir() {
        web.evaluateJavaScript("window.dispatchEvent(new Event('simit-devam'))")
    }
    @objc private func duraklat() {
        web.evaluateJavaScript("window.dispatchEvent(new Event('simit-dur'))")
    }
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, let data = message.body as? [String: String] else { return }
        switch data["tip"] {
        case "vurus": darbe.impactOccurred()
        case "paylas":
            guard let text = data["veri"], text.count < 320, presentedViewController == nil else { return }
            let sheet = UIActivityViewController(activityItems: [text], applicationActivities: nil)
            sheet.popoverPresentationController?.sourceView = web
            sheet.popoverPresentationController?.sourceRect = CGRect(x: web.bounds.midX,
                y: web.bounds.midY, width: 1, height: 1)
            present(sheet, animated: true)
        default: break
        }
    }
}
