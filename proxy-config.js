const httpProxy = require('http-proxy');
const http = require('http');

// Create proxy server
const proxy = httpProxy.createProxyServer({});

// Create target server
const targetServer = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Hello from target server!');
}).listen(3000);

// Create proxy listener
const proxyServer = http.createServer((req, res) => {
  // Log requests to console
  console.log('Proxied request:', req.method, req.url);
  
  // Forward request to target server
  proxy.web(req, res, {
    target: 'http://localhost:3000'
  });
}).listen(8081);

console.log('Proxy server running on port 8081');
console.log('Target server running on port 3000');

// Error handling
proxy.on('error', function(err) {
  console.log('Proxy error:', err);
});
