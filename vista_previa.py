"""Vista previa de la invitación, con una CI de prueba."""
import argparse
import json
import secrets
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
PRIVATE = ROOT / "privado"
PORT = 8766
PHOTO_PREFIX = "/fotos/" + secrets.token_urlsafe(32) + "/"
ALLOWED_ORIGINS = {
    f"http://{host}:{port}"
    for host in ("localhost", "127.0.0.1")
    for port in (8765, PORT)
}


class Preview(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT / "docs"), **kwargs)

    def end_headers(self):
        origin = self.headers.get("Origin")
        if origin in ALLOWED_ORIGINS:
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_POST(self):
        if self.path != "/demo/confirmar":
            return self.send_error(HTTPStatus.NOT_FOUND)
        origin = self.headers.get("Origin")
        host, port = self.server.server_address
        if origin and origin not in ALLOWED_ORIGINS | {f"http://{host}:{port}"}:
            return self.send_error(HTTPStatus.FORBIDDEN)
        try:
            length = int(self.headers.get("Content-Length", 0))
            if not 0 < length < 512:
                return self.send_error(HTTPStatus.BAD_REQUEST)
            ci = self.rfile.read(length).decode("ascii")
        except (ValueError, UnicodeError):
            return self.send_error(HTTPStatus.BAD_REQUEST)
        if ci != "1234567":
            return self.send_error(HTTPStatus.FORBIDDEN)
        destino = json.loads((PRIVATE / "destino.json").read_text(encoding="utf-8"))
        for foto in destino["portada"] + destino["fotos"]:
            foto["url"] = PHOTO_PREFIX + foto.pop("archivo")
        content = json.dumps(destino).encode()
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(content)))
        self.end_headers()
        self.wfile.write(content)

    def do_GET(self):
        path = urlsplit(self.path).path
        if not path.startswith("/fotos/"):
            return super().do_GET()
        name = path.removeprefix(PHOTO_PREFIX)
        if not path.startswith(PHOTO_PREFIX) or Path(name).name != name or not name.endswith(".jpg"):
            return self.send_error(HTTPStatus.NOT_FOUND)
        photo = PRIVATE / name
        if not photo.is_file():
            return self.send_error(HTTPStatus.NOT_FOUND)
        content = photo.read_bytes()
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", "image/jpeg")
        self.send_header("Content-Length", str(len(content)))
        self.end_headers()
        self.wfile.write(content)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--bind", default="127.0.0.1", help="Interfaz IPv4 para la vista previa")
    args = parser.parse_args()
    ThreadingHTTPServer((args.bind, PORT), Preview).serve_forever()
