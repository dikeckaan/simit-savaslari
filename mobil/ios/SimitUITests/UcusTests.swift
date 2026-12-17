import XCTest

final class UcusTests: XCTestCase {
    @MainActor
    func testModKaydi() {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launch()
        let klasik = app.webViews.firstMatch.switches["Klasik"]
        XCTAssertTrue(klasik.waitForExistence(timeout: 30))
        klasik.tap()
        XCTAssertEqual(klasik.value as? String, "1")
        app.terminate()
        app.launch()
        XCTAssertTrue(klasik.waitForExistence(timeout: 30))
        XCTAssertEqual(klasik.value as? String, "1")
        let rahat = app.webViews.firstMatch.switches["Rahat"]
        rahat.tap()
        XCTAssertEqual(rahat.value as? String, "1")
    }

    @MainActor
    func testUcusVeMola() {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launch()
        let web = app.webViews.firstMatch
        XCTAssertTrue(web.waitForExistence(timeout: 15))
        func dugme(_ baslik: String) -> XCUIElement {
            web.buttons.matching(NSPredicate(format: "label ==[c] %@", baslik)).firstMatch
        }
        let baslat = dugme("Havalan")
        XCTAssertTrue(baslat.waitForExistence(timeout: 30))
        baslat.tap()
        let dur = dugme("Duraklat")
        XCTAssertTrue(dur.waitForExistence(timeout: 8))
        let bas = web.coordinate(withNormalizedOffset: CGVector(dx: 0.2, dy: 0.75))
        let son = web.coordinate(withNormalizedOffset: CGVector(dx: 0.45, dy: 0.55))
        bas.press(forDuration: 0.15, thenDragTo: son)
        let goruntu = XCTAttachment(screenshot: app.screenshot())
        goruntu.name = "Uçuş"
        goruntu.lifetime = .keepAlways
        add(goruntu)
        dur.tap()
        let devam = dugme("Devam et")
        XCTAssertTrue(devam.waitForExistence(timeout: 6))
        devam.tap()
        XCTAssertTrue(dur.waitForExistence(timeout: 6))
        dur.tap()
        let menu = dugme("Ana menü")
        XCTAssertTrue(menu.waitForExistence(timeout: 6))
        menu.tap()
        XCTAssertTrue(baslat.waitForExistence(timeout: 6))
    }
}
