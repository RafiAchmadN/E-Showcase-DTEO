// Passenger-compatible entry point for cPanel's "Setup Node.js App".
//
// cPanel's Node.js Selector (Phusion Passenger) expects a plain Node.js
// script as the "Application Startup File" that creates an HTTP server and
// listens on process.env.PORT (Passenger assigns this automatically). The
// standard `next start` CLI does not fit that model, so this file uses
// Next.js's programmatic server API instead.
//
// Local dev / Docker / Render should keep using `npm run start` (next
// start) as usual — this file is only needed for the cPanel deployment.
const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');

const dev = process.env.NODE_ENV !== 'production';
const hostname = process.env.HOSTNAME || '0.0.0.0';
const port = parseInt(process.env.PORT || '3000', 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app
  .prepare()
  .then(() => {
    createServer((req, res) => {
      const parsedUrl = parse(req.url, true);
      handle(req, res, parsedUrl);
    }).listen(port, () => {
      console.log(`> SIMPONI DTEO frontend ready on port ${port}`);
    });
  })
  .catch((err) => {
    console.error('Failed to start Next.js server:', err);
    process.exit(1);
  });
