const http = require('http');

const PORT = 3000;
const HOST = 'localhost';

const server = http.createServer((req, res) => {
  const { method } = req;
  const parsedUrl = new URL(req.url, `http://${req.headers.host || `${HOST}:${PORT}`}`);
  const pathname = parsedUrl.pathname;

  // Custom header applied to all responses
  res.setHeader('X-Powered-By', 'Node.js-HTTP-Server');

  // 1. GET / -> Plain text greeting (200)
  if (method === 'GET' && pathname === '/') {
    res.writeHead(200, {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=60',
      'X-Custom-Message': 'Welcome-Home'
    });
    res.end('Hello! Welcome to the Node.js HTTP Server.');
    return;
  }

  // 2. GET /about -> Simple HTML page with custom headers (200)
  if (method === 'GET' && pathname === '/about') {
    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>About - Node.js Server</title>
</head>
<body>
  <h1>About This Server</h1>
  <p>This HTML page is served using Node.js's built-in <code>http</code> module with custom response headers.</p>
</body>
</html>`;

    res.setHeader('X-Author', 'NodeJS-Assignment-3');
    res.setHeader('X-Page-Type', 'Static-HTML');
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=300'
    });
    res.end(htmlContent);
    return;
  }

  // 3. GET /info -> Server & request metadata in JSON (200)
  if (method === 'GET' && pathname === '/info') {
    const metadata = {
      server: {
        name: 'Static File & Custom Header Server',
        port: PORT,
        nodeVersion: process.version,
        platform: process.platform,
        uptimeSeconds: Number(process.uptime().toFixed(2)),
        timestamp: new Date().toISOString()
      },
      request: {
        method: req.method,
        url: req.url,
        pathname: pathname,
        httpVersion: req.httpVersion,
        headers: req.headers
      }
    };

    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Format': 'Server-Metadata-JSON'
    });
    res.end(JSON.stringify(metadata, null, 2));
    return;
  }

  // 4. ANY /* -> 404 Not Found with error message
  const errorResponse = {
    statusCode: 404,
    error: 'Not Found',
    message: `Cannot ${method} ${pathname}`
  };

  res.writeHead(404, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-cache',
    'X-Error-Reason': 'Route-Not-Found'
  });
  res.end(JSON.stringify(errorResponse, null, 2));
});

server.listen(PORT, HOST, () => {
  console.log(`Server is running at http://${HOST}:${PORT}`);
  console.log(`Listening on port ${PORT}`);
});
