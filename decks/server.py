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
    ips = set()
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("10.255.255.255", 1))
        ips.add(s.getsockname()[0])
        s.close()
    except OSError:
        pass
    try:
        for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            ips.add(info[4][0])
    except OSError:
        pass
    return sorted(ip for ip in ips if not ip.startswith("127."))


if __name__ == "__main__":
    server = ThreadingHTTPServer(("0.0.0.0", PORT), Handler)
    server.daemon_threads = True
    print("Server läuft. Öffne auf dem iPad (oder Handy) im selben Netz oder über WireGuard:")
    for ip in local_ips() or ["<IP-dieses-Rechners>"]:
        print(f"   http://{ip}:{PORT}/")
    print("Beenden mit Strg+C.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nBeendet.")
