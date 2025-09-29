// backend/server.js - Portswigger-style TCP backend
const net = require("net");

const PORT = 8080;

function makeHttpResponse(body) {
  return [
    "HTTP/1.1 200 OK",
    "Content-Type: text/plain; charset=utf-8",
    "Content-Length: " + Buffer.byteLength(body),
    "",
    body
  ].join("\r\n");
}

const server = net.createServer((socket) => {
  let buffer = Buffer.alloc(0);

  socket.on("data", (data) => {
    buffer = Buffer.concat([buffer, data]);
    const s = buffer.toString("latin1"); // preserve raw bytes

    // If we detect "GPOST" pattern anywhere — simulate lab response
    if (s.includes("GPOST")) {
      const body = "Unrecognized method GPOST\n";
      socket.write(makeHttpResponse(body));
      socket.end();
      console.log("Detected GPOST -> responded with Unrecognized method GPOST");
      return;
    }

    // If we detect a smuggled GET /admin, reveal secret
    if (s.includes("GET /admin")) {
      const body = "ADMIN PANEL — SECRET: top_secret_12345\n";
      socket.write(makeHttpResponse(body));
      socket.end();
      console.log("Detected smuggled GET /admin -> revealed secret");
      return;
    }

    // Heuristic: if headers end, respond OK (avoid hanging)
    if (s.includes("\r\n\r\n")) {
      const body = "OK\n";
      socket.write(makeHttpResponse(body));
      // keep short delay then close to simplify state
      setTimeout(() => {
        try { socket.end(); } catch (e) {}
      }, 100);
    }
  });

  socket.on("end", () => {});
  socket.on("error", (err) => console.error("Socket error", err && err.message));
});

server.listen(PORT, () => console.log("Portswigger-style TCP backend listening on", PORT));
