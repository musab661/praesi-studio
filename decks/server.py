#!/usr/bin/env python3
"""Kleiner Server für die Präsentation.

Start:  python3 server.py          (Port 8000)
        python3 server.py 8080     (anderer Port)

Er zeigt die Dateien aus diesem Ordner an und hält alle geöffneten Ansichten
(Publikum, Referent, Partnerin) auf derselben Folie. Braucht nur Python 3,
keine Installation.
"""
import json
import os
import queue
import socket
import sys
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
ROOT = os.path.dirname(os.path.abspath(__file__))

clients = []
lock = threading.Lock()
last_state = {}


def broadcast(data):
    with lock:
        for q in list(clients):
            q.put(data)


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)

    def log_message(self, *args):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self):
        path = self.path.split("?")[0]
        if path.endswith("/sync/ping"):
            body = b"ok"
            self.send_response(200)
            self.send_header("Content-Type", "text/plain")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        if path.endswith("/sync/events"):
            self.send_response(200)
            self.send_header("Content-Type", "text/event-stream")
            self.send_header("Connection", "keep-alive")
            self.end_headers()
            q = queue.Queue()
            with lock:
                clients.append(q)
            try:
                for data in list(last_state.values()):
                    self.wfile.write(f"data: {data}\n\n".encode())
                self.wfile.flush()
                while True:
                    try:
                        data = q.get(timeout=15)
                        self.wfile.write(f"data: {data}\n\n".encode())
                    except queue.Empty:
                        self.wfile.write(b": keepalive\n\n")
                    self.wfile.flush()
            except (BrokenPipeError, ConnectionResetError, OSError):
                pass
            finally:
                with lock:
                    if q in clients:
                        clients.remove(q)
            return
        super().do_GET()

    def do_POST(self):
        if not self.path.split("?")[0].endswith("/sync/msg"):
            self.send_error(404)
            return
        length = min(int(self.headers.get("Content-Length", 0)), 10000)
        raw = self.rfile.read(length).decode("utf-8", "replace")
        try:
            msg = json.loads(raw)
            data = json.dumps(msg)
        except ValueError:
            self.send_error(400)
            return
        if msg.get("type") == "state":
            last_state[str(msg.get("deck", ""))] = data
        broadcast(data)
        self.send_response(204)
        self.end_headers()


def local_ips():
    """Adressen dieses Rechners für andere Geräte, die beste zuerst.

    iPhone-Hotspot ab iOS 18: Jedes Gerät bekommt dieselbe IPv4-Adresse 192.0.0.2, Geräte erreichen sich
    untereinander nur über IPv6. Deshalb fallen 192.0.0.x weg und IPv6-Adressen kommen dazu (in eckigen Klammern)."""
    v4, v6 = set(), set()
    probes = [(socket.AF_INET, ("10.255.255.255", 1), v4), (socket.AF_INET6, ("2001:db8::1", 1), v6)]
    for family, target, found in probes:  # über welche Adresse ginge Verkehr nach draußen? (sendet nichts)
        try:
            s = socket.socket(family, socket.SOCK_DGRAM)
            s.connect(target)
            found.add(s.getsockname()[0])
            s.close()
        except OSError:
            pass
    for family, found in ((socket.AF_INET, v4), (socket.AF_INET6, v6)):
        try:
            for info in socket.getaddrinfo(socket.gethostname(), None, family):
                found.add(info[4][0])
        except OSError:
            pass
    good4 = sorted(ip for ip in v4 if not ip.startswith(("127.", "169.254.", "192.0.0.")))
    good6 = sorted(ip for ip in v6 if "%" not in ip and (ip[:1] in "23" or ip[:2].lower() in ("fc", "fd")))
    return good4 + [f"[{ip}]" for ip in good6[:2]]


class DualStackServer(ThreadingHTTPServer):
    """Nimmt IPv4 und IPv6 an (IPv6 braucht man im iPhone-Hotspot ab iOS 18)."""
    address_family = socket.AF_INET6

    def server_bind(self):
        try:
            self.socket.setsockopt(socket.IPPROTO_IPV6, socket.IPV6_V6ONLY, 0)
        except (AttributeError, OSError):
            pass
        super().server_bind()


if __name__ == "__main__":
    try:
        server = DualStackServer(("::", PORT), Handler)
    except OSError:  # Rechner ohne IPv6
        server = ThreadingHTTPServer(("0.0.0.0", PORT), Handler)
    server.daemon_threads = True
    print("Server läuft. Öffne auf dem iPad (oder Handy) im selben Netz oder über WireGuard:")
    for ip in local_ips() or ["<IP-dieses-Rechners>"]:
        print(f"   http://{ip}:{PORT}/")
    if any(ip.startswith("[") for ip in local_ips()):
        print("Im iPhone-Hotspot klappt meist nur die Adresse mit eckigen Klammern (IPv6).")
    print("Beenden mit Strg+C.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nBeendet.")
