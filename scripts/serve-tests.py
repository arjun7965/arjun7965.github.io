"""Serve this checkout to Playwright on loopback only."""

import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from functools import partial


class TestServer(ThreadingHTTPServer):
    # Parallel browsers can request more assets at once than the default backlog of five.
    request_queue_size = 128


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    handler = partial(SimpleHTTPRequestHandler, directory=str(root))
    with TestServer(("127.0.0.1", int(sys.argv[1])), handler) as server:
        server.serve_forever()
