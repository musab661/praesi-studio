import Foundation
import Network
import UIKit

/// Kleiner Webserver auf dem iPad, solange eine Präsentation offen ist und jemand auf „Partner“ getippt hat.
/// Ein zweites Gerät im selben WLAN (Handy, Tablet, Laptop) öffnet im Browser die Referentenansicht
/// und bleibt mit der Präsentation synchron. Dieselben Regeln wie decks/server.py (docs/ENGINE.md,
/// Synchronisation), nur unter einem Zugangscode:
///   GET  /<code>/             die Präsentation, direkt als Referentenansicht auf der aktuellen Folie
///   GET  /<code>/sync/ping    "ok"
///   GET  /<code>/sync/events  Server-Sent Events (zuerst der aktuelle Stand)
///   POST /<code>/sync/msg     Nachricht (JSON) vom Partner
/// Läuft komplett auf dem Main-Thread (wenig Verkehr: ein paar kleine Nachrichten pro Sekunde).
@MainActor
final class PartnerServer {
    enum Status: Equatable {
        case starting
        case running(port: UInt16)
        case failed(String)
    }

    /// Zugangscode in der Adresse (neu bei jeder Präsentation), damit nicht jeder im WLAN mitsteuert
    let code = String(Int.random(in: 1000...9999))
    private(set) var status: Status = .starting
    var connectedDevices: Int { eventClients.count }
    /// Darf der Partner weiterschalten (Folie, Umfrage, Video, Wörter)? Sonst sieht er nur mit.
    var allowControl = true

    /// Aktueller Stand der Präsentation (für den Start des Partners und für Antworten auf "ask")
    var currentState: () -> DeckState = { DeckState() }
    /// Geprüfte Nachricht (JSON) eines Partner-Geräts, für die Ansichten auf dem iPad
    var onMessage: ((String) -> Void)?
    /// Status oder Zahl der verbundenen Geräte hat sich geändert
    var onChange: (() -> Void)?

    private let deckURL: URL
    private var deckData: Data?
    /// Kennung der Präsentation (Core.id), gelernt aus den Nachrichten der iPad-Ansichten
    private var deckID: String?
    private var listener: NWListener?
    private var eventClients: [ObjectIdentifier: NWConnection] = [:]
    private var keepAlive: Timer?
    private var foregroundObserver: NSObjectProtocol?
    private var ports: [UInt16] = [8000, 8001, 8080, 8888, 0]   // 0 = irgendein freier
    private var portIndex = 0
    private var failures = 0
    private var stopped = true

    init(deckURL: URL) {
        self.deckURL = deckURL
    }

    func start() {
        guard stopped else { return }
        stopped = false
        deckData = try? Data(contentsOf: deckURL)
        listen()
        keepAlive = Timer.scheduledTimer(withTimeInterval: 15, repeats: true) { [weak self] _ in
            MainActor.assumeIsolated { self?.sendToEventClients(": keepalive\n\n") }
        }
        // Nach dem Zurückkehren in die App: Server neu starten, falls iPadOS ihn beendet hat
        foregroundObserver = NotificationCenter.default.addObserver(
            forName: UIApplication.didBecomeActiveNotification, object: nil, queue: .main) { [weak self] _ in
            MainActor.assumeIsolated {
                guard let self, !self.stopped else { return }
                if case .running = self.status { return }
                self.failures = 0
                self.listen()
            }
        }
    }

    func stop() {
        stopped = true
        keepAlive?.invalidate()
        keepAlive = nil
        if let foregroundObserver { NotificationCenter.default.removeObserver(foregroundObserver) }
        foregroundObserver = nil
        listener?.cancel()
        listener = nil
        let clients = eventClients.values
        eventClients.removeAll()
        clients.forEach { $0.cancel() }
    }

    /// Nachricht einer Ansicht auf dem iPad an alle Partner-Geräte weitergeben
    func broadcast(_ json: String) {
        guard !stopped else { return }
        if deckID == nil,
           let object = try? JSONSerialization.jsonObject(with: Data(json.utf8)) as? [String: Any],
           let deck = object["deck"] as? String {
            deckID = deck
        }
        sendToEventClients("data: \(Self.oneLine(json))\n\n")
    }

    /// Wie das iPad im WLAN erreichbar ist
    struct LocalNetwork: Equatable {
        /// Host-Teil der Adresse, beste zuerst: "192.168.1.20" oder "[2a01:598:…]" (IPv6 in eckigen Klammern)
        var hosts: [String] = []
        /// Nur eine Adresse 192.0.0.x gefunden und keine IPv6-Adresse: iPhone-Hotspot, in dem Geräte sich nicht erreichen
        var isolated = false
    }

    /// Adressen des iPads im WLAN, die beste zuerst.
    ///
    /// iPhone-Hotspot ab iOS 18: Jedes Gerät bekommt dieselbe IPv4-Adresse 192.0.0.2, und Geräte erreichen sich
    /// untereinander nur über IPv6 (Apple Developer Forums, Thread 773086). Mit http://192.0.0.2 landet das Handy
    /// des Partners bei sich selbst („nicht mit dem Internet verbunden“). Deshalb: eine normale IPv4-Adresse zuerst
    /// (WLAN zu Hause oder in der Schule, Android-Hotspot), sonst die IPv6-Adresse des WLANs.
    /// Weg fallen 192.0.0.x, 169.254.x (keine echte Verbindung) und IPv6 fe80:: (gilt nur an einem Anschluss, das kann kein Browser).
    static func localNetwork() -> LocalNetwork {
        var found: [(rank: Int, name: String, order: Int, host: String)] = []
        var hotspotIPv4 = false
        var list: UnsafeMutablePointer<ifaddrs>?
        guard getifaddrs(&list) == 0, let first = list else { return LocalNetwork() }
        defer { freeifaddrs(list) }
        for pointer in sequence(first: first, next: { $0.pointee.ifa_next }) {
            let entry = pointer.pointee
            let flags = Int32(truncatingIfNeeded: entry.ifa_flags)
            guard let address = entry.ifa_addr,
                  flags & IFF_UP != 0, flags & IFF_RUNNING != 0, flags & IFF_LOOPBACK == 0 else { continue }
            let family = Int32(address.pointee.sa_family)
            guard family == AF_INET || family == AF_INET6 else { continue }
            let name = String(cString: entry.ifa_name)
            guard name.hasPrefix("en") || name.hasPrefix("bridge") else { continue }
            var host = [CChar](repeating: 0, count: Int(NI_MAXHOST))
            guard getnameinfo(address, socklen_t(address.pointee.sa_len), &host, socklen_t(host.count),
                              nil, 0, NI_NUMERICHOST) == 0 else { continue }
            let ip = String(cString: host)
            let wifi = name == "en0"   // WLAN
            if family == AF_INET {
                if ip.hasPrefix("169.254.") { continue }
                if ip.hasPrefix("192.0.0.") { hotspotIPv4 = true; continue }
                found.append((wifi ? 0 : 2, name, found.count, ip))
            } else {
                // Nur weltweite (2…, 3…) und private (fc…, fd…) IPv6-Adressen
                let lower = ip.lowercased()
                guard !lower.contains("%"), let digit = lower.first,
                      digit == "2" || digit == "3" || lower.hasPrefix("fc") || lower.hasPrefix("fd") else { continue }
                found.append((wifi ? 1 : 3, name, found.count, "[\(ip)]"))
            }
        }
        let ranked = found.sorted {
            if $0.rank != $1.rank { return $0.rank < $1.rank }
            if $0.name != $1.name { return $0.name.localizedStandardCompare($1.name) == .orderedAscending }
            return $0.order < $1.order
        }
        // Höchstens zwei IPv6-Adressen (iOS hat oft mehrere gleichzeitig), insgesamt höchstens drei
        var hosts: [String] = []
        var ipv6 = 0
        for entry in ranked where !hosts.contains(entry.host) {
            if entry.host.hasPrefix("[") {
                if ipv6 >= 2 { continue }
                ipv6 += 1
            }
            hosts.append(entry.host)
            if hosts.count == 3 { break }
        }
        return LocalNetwork(hosts: hosts, isolated: hosts.isEmpty && hotspotIPv4)
    }

    // MARK: - Lauschen

    private func listen() {
        listener?.cancel()
        listener = nil
        let port = ports[min(portIndex, ports.count - 1)]
        let parameters = NWParameters.tcp
        parameters.allowLocalEndpointReuse = true
        let newListener: NWListener
        do {
            newListener = try NWListener(using: parameters,
                                         on: port == 0 ? .any : (NWEndpoint.Port(rawValue: port) ?? .any))
        } catch {
            nextPort()
            return
        }
        newListener.stateUpdateHandler = { [weak self, weak newListener] state in
            MainActor.assumeIsolated {
                guard let self, let newListener, newListener === self.listener else { return }
                self.listenerChanged(state, newListener)
            }
        }
        newListener.newConnectionHandler = { [weak self] connection in
            MainActor.assumeIsolated { self?.accept(connection) }
        }
        listener = newListener
        status = .starting
        onChange?()
        newListener.start(queue: .main)
    }

    private func listenerChanged(_ state: NWListener.State, _ listener: NWListener) {
        switch state {
        case .ready:
            failures = 0
            status = .running(port: listener.port?.rawValue ?? 0)
            onChange?()
        case .failed(let error):
            listener.cancel()
            self.listener = nil
            if case .posix(let posix) = error, posix == .EADDRINUSE {
                nextPort()
                return
            }
            failures += 1
            guard failures <= 5, !stopped else {
                status = .failed(L("Der Partner-Server läuft nicht ({0}). Präsentation beenden und neu öffnen.", error.localizedDescription))
                onChange?()
                return
            }
            DispatchQueue.main.asyncAfter(deadline: .now() + 1) { [weak self] in
                MainActor.assumeIsolated {
                    guard let self, !self.stopped, self.listener == nil else { return }
                    self.listen()
                }
            }
        default:
            break
        }
    }

    private func nextPort() {
        portIndex += 1
        if portIndex < ports.count {
            listen()
        } else {
            status = .failed(L("Kein freier Anschluss (Port) für den Partner-Server gefunden."))
            onChange?()
        }
    }

    // MARK: - Verbindungen

    private func accept(_ connection: NWConnection) {
        connection.stateUpdateHandler = { [weak self] state in
            MainActor.assumeIsolated {
                switch state {
                case .failed, .cancelled: self?.drop(connection)
                default: break
                }
            }
        }
        connection.start(queue: .main)
        receive(on: connection, buffer: Data())
    }

    private func receive(on connection: NWConnection, buffer: Data) {
        connection.receive(minimumIncompleteLength: 1, maximumLength: 65_536) { [weak self] data, _, isComplete, error in
            MainActor.assumeIsolated {
                guard let self else { return }
                var collected = buffer
                if let data { collected.append(data) }
                switch HTTPRequest.parse(collected) {
                case .complete(let request):
                    self.handle(request, on: connection)
                case .invalid:
                    self.respond(connection, status: "400 Bad Request")
                case .incomplete:
                    if error != nil || isComplete {
                        connection.cancel()
                    } else {
                        self.receive(on: connection, buffer: collected)
                    }
                }
            }
        }
    }

    private func drop(_ connection: NWConnection) {
        if eventClients.removeValue(forKey: ObjectIdentifier(connection)) != nil, !stopped {
            onChange?()
        }
        connection.cancel()
    }

    private func handle(_ request: HTTPRequest, on connection: NWConnection) {
        let prefix = "/" + code
        guard request.path == prefix || request.path.hasPrefix(prefix + "/") else {
            respond(connection, status: "404 Not Found", type: "text/html; charset=utf-8", body: Data(Self.wrongAddressPage.utf8))
            return
        }
        switch (request.method, String(request.path.dropFirst(prefix.count))) {
        case ("GET", ""):
            respond(connection, status: "301 Moved Permanently", headers: ["Location: \(prefix)/"])
        case ("GET", "/"), ("GET", "/index.html"):
            respond(connection, status: "200 OK", type: "text/html; charset=utf-8", body: deckPage())
        case ("GET", "/sync/ping"):
            respond(connection, status: "200 OK", type: "text/plain", body: Data("ok".utf8))
        case ("GET", "/sync/events"):
            openEvents(on: connection)
        case ("POST", "/sync/msg"):
            respond(connection, status: "204 No Content")
            received(request.body)
        default:
            respond(connection, status: "404 Not Found")
        }
    }

    private func respond(_ connection: NWConnection, status: String, type: String? = nil,
                         body: Data = Data(), headers: [String] = []) {
        var head = "HTTP/1.1 \(status)\r\nContent-Length: \(body.count)\r\nCache-Control: no-store\r\nConnection: close\r\n"
        if let type { head += "Content-Type: \(type)\r\n" }
        for line in headers { head += line + "\r\n" }
        var data = Data((head + "\r\n").utf8)
        data.append(body)
        connection.send(content: data, contentContext: .finalMessage, isComplete: true,
                        completion: .contentProcessed { _ in connection.cancel() })
    }

    /// Die Präsentation, mit Startpunkt = aktuelle Folie und direkt als Referentenansicht (#referent)
    private func deckPage() -> Data {
        guard var data = deckData else {
            return Data("<!DOCTYPE html><meta charset=\"utf-8\"><p>\(L("Präsentation nicht gefunden."))</p>".utf8)
        }
        let script = "<script>window.__praesiStart=\(currentState().json);"
            + "if(!location.hash)history.replaceState(null,'','#referent')</script>"
        let end = data.index(data.startIndex, offsetBy: min(4096, data.count))
        if let head = data.range(of: Data("<head>".utf8), in: data.startIndex..<end) {
            data.insert(contentsOf: Data(script.utf8), at: head.upperBound)
        }
        return data
    }

    private func openEvents(on connection: NWConnection) {
        eventClients[ObjectIdentifier(connection)] = connection
        let text = "HTTP/1.1 200 OK\r\nContent-Type: text/event-stream\r\nCache-Control: no-store\r\n"
            + "Connection: keep-alive\r\n\r\nretry: 2000\n\ndata: \(stateMessage())\n\n"
        connection.send(content: Data(text.utf8), completion: .contentProcessed { [weak self] error in
            MainActor.assumeIsolated { if error != nil { self?.drop(connection) } }
        })
        onChange?()
    }

    private func sendToEventClients(_ text: String) {
        let data = Data(text.utf8)
        for connection in eventClients.values {
            connection.send(content: data, completion: .contentProcessed { [weak self] error in
                MainActor.assumeIsolated { if error != nil { self?.drop(connection) } }
            })
        }
    }

    /// Nachricht vom Partner: prüfen, als sauberes JSON neu schreiben, weitergeben
    private func received(_ body: Data) {
        guard !stopped,
              let message = (try? JSONSerialization.jsonObject(with: body)) as? [String: Any],
              let type = message["type"] as? String,
              let clean = try? JSONSerialization.data(withJSONObject: message),
              let json = String(data: clean, encoding: .utf8) else { return }
        if let deck = message["deck"] as? String {
            if let deckID, deck != deckID { return }   // Seite einer anderen Präsentation
            deckID = deckID ?? deck
        }
        if type == "ask" {
            // Jemand kommt dazu und fragt nach dem Stand: sofort antworten
            sendToEventClients("data: \(stateMessage())\n\n")
        }
        if ["state", "poll", "video", "live"].contains(type) && !allowControl {
            // Nur zuschauen: Der Partner springt zurück auf den aktuellen Stand
            sendToEventClients("data: \(stateMessage())\n\n")
            return
        }
        onMessage?(json)                                  // Ansichten auf dem iPad
        sendToEventClients("data: \(json)\n\n")          // andere Partner (die eigene Nachricht ignoriert die Seite)
    }

    /// Aktueller Stand als Nachricht {type:'state', …} wie von der Engine
    private func stateMessage() -> String {
        let state = currentState()
        var object: [String: Any] = ["type": "state", "idx": state.idx, "step": state.step]
        if let yes = state.pollYes, let total = state.pollClass {
            object["h"] = yes
            object["c"] = total
        }
        if !state.live.isEmpty { object["live"] = state.live }
        if let deckID { object["deck"] = deckID }
        guard let data = try? JSONSerialization.data(withJSONObject: object),
              let json = String(data: data, encoding: .utf8) else { return "{}" }
        return json
    }

    private static func oneLine(_ text: String) -> String {
        text.replacingOccurrences(of: "\r", with: "").replacingOccurrences(of: "\n", with: " ")
    }

    private static let wrongAddressPage = """
    <!DOCTYPE html><html lang="\(appLanguage)"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\
    <title>Praesi</title><body style="font:18px/1.5 system-ui;padding:32px;background:#14161c;color:#eef0f6">\
    <h1 style="font-size:26px">Praesi</h1><p>\(L("Diese Adresse stimmt nicht (mehr). Scanne den QR-Code auf dem iPad neu: In der Präsentation oben auf <b>Partner</b> tippen."))</p></body></html>
    """
}

/// Eine HTTP-Anfrage (nur das Nötigste: Methode, Pfad, Inhalt)
private struct HTTPRequest {
    let method: String
    let path: String
    let body: Data

    enum Result {
        case incomplete
        case invalid
        case complete(HTTPRequest)
    }

    static func parse(_ data: Data) -> Result {
        guard let headerEnd = data.range(of: Data("\r\n\r\n".utf8)) else {
            return data.count > 16_384 ? .invalid : .incomplete
        }
        guard let head = String(data: data[data.startIndex..<headerEnd.lowerBound], encoding: .utf8) else { return .invalid }
        let lines = head.components(separatedBy: "\r\n")
        let parts = lines[0].split(separator: " ")
        guard parts.count >= 2 else { return .invalid }
        var length = 0
        for line in lines.dropFirst() {
            let pair = line.split(separator: ":", maxSplits: 1)
            if pair.count == 2, pair[0].trimmingCharacters(in: .whitespaces).lowercased() == "content-length" {
                length = Int(pair[1].trimmingCharacters(in: .whitespaces)) ?? -1
            }
        }
        guard (0...16_384).contains(length) else { return .invalid }
        let bodyStart = headerEnd.upperBound
        guard data.endIndex - bodyStart >= length else { return .incomplete }
        let path = String(parts[1].split(separator: "?", maxSplits: 1, omittingEmptySubsequences: false).first ?? "")
        return .complete(HTTPRequest(method: String(parts[0]), path: path,
                                     body: Data(data[bodyStart..<(bodyStart + length)])))
    }
}
