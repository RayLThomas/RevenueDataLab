"""Serve a throwaway form preview on the loopback interface."""

import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
from urllib.parse import parse_qs

ROOT = Path(__file__).resolve().parents[1]
FORMS = {"/api/preview/contact": "contact", "/api/preview/newsletter": "newsletter"}


class PreviewHandler(SimpleHTTPRequestHandler):
    def send_error(self, code, message=None, explain=None):
        if code == 404 and self.command in {"GET", "HEAD"}:
            try:
                body = (Path(self.directory) / "404.html").read_bytes()
            except OSError:
                return super().send_error(code, message, explain)

            self.send_response(404)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(body)
            return

        return super().send_error(code, message, explain)

    def do_POST(self):
        form = FORMS.get(self.path)
        if not form:
            return self.reply(404, "This form is unavailable.")

        port = self.server.server_port
        hosts = {f"127.0.0.1:{port}", f"localhost:{port}"}
        origin = self.headers.get("Origin")
        if self.headers.get("Host") not in hosts or (
            origin and origin not in {f"http://{host}" for host in hosts}
        ):
            return self.reply(403, "Use the local preview to submit this form.")

        if self.headers.get_content_type() != "application/x-www-form-urlencoded":
            return self.reply(415, "This form needs URL-encoded fields.")

        length_header = self.headers.get("Content-Length", "")
        if not length_header.isascii() or not length_header.isdecimal() or len(length_header) > 5:
            return self.reply(400, "This submission has an invalid length.")

        length = int(length_header)
        if length > 48_000:
            return self.reply(413, "This test submission is too long.")

        try:
            fields = parse_qs(
                self.rfile.read(length).decode("utf-8"),
                keep_blank_values=True,
                max_num_fields=5,
            )
        except (UnicodeError, ValueError):
            return self.reply(400, "This submission could not be read.")

        email = fields.get("email", [""])[0].strip()
        if len(email) > 254 or not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email):
            return self.reply(400, "Enter a valid email address.")

        if form == "contact":
            for field in ("firstName", "lastName"):
                value = fields.get(field, [""])[0].strip()
                if not value or len(value) > 100:
                    return self.reply(400, "Enter both first and last name.")
            message = fields.get("message", [""])[0]
            if not message.strip():
                return self.reply(400, "Enter a message.")
            if len(fields.get("phone", [""])[0]) > 50 or len(message) > 3000:
                return self.reply(400, "The phone number or message is too long.")

        return self.reply(200, "Test submission received. Nothing was sent or saved.")

    def reply(self, status, message):
        body = json.dumps({"message": message}).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8081)
    port = parser.parse_args().port
    if not 1 <= port <= 65535:
        parser.error("the port must be between 1 and 65535")

    npm = shutil.which("npm.cmd" if os.name == "nt" else "npm")
    if not npm:
        parser.error("npm is needed to build the preview")

    preview = ROOT / ".form-preview"
    handler = partial(PreviewHandler, directory=str(preview))
    with ThreadingHTTPServer(("127.0.0.1", port), handler) as server:
        subprocess.run(
            [npm, "run", "build", "--", "--output=.form-preview"],
            check=True,
            cwd=ROOT,
            env={**os.environ, "RDL_FORM_PREVIEW": "1"},
        )
        print(f"Form preview at http://127.0.0.1:{port}/", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
