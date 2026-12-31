import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const port = Number(process.env.PORT ?? '3000');
if (!Number.isInteger(port) || port < 0 || port > 65535) {
  console.error('PORT must be an integer between 0 and 65535.');
  process.exit(1);
}

const indexPage = {file: 'index.html', contentType: 'text/html; charset=utf-8'};
const routes = new Map([
  ['/', indexPage],
  ['/index.html', indexPage],
  ...['app', 'analytics', 'basics', 'objs-arrays-enums', 'union-aliases'].map(
    lesson => [`/dist/${lesson}.js`, {
      file: `dist/${lesson}.js`, contentType: 'text/javascript; charset=utf-8'
    }]
  )
]);

const server = createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, {Allow: 'GET, HEAD'}).end();
    return;
  }
  const route = routes.get(request.url.split('?')[0]);
  if (!route) {
    response.writeHead(404).end('Not found');
    return;
  }
  try {
    const content = await readFile(new URL(route.file, import.meta.url));
    response.writeHead(200, {
      'Content-Type': route.contentType,
      'Content-Length': content.length,
      'X-Content-Type-Options': 'nosniff'
    });
    response.end(request.method === 'HEAD' ? undefined : content);
  } catch {
    response.writeHead(500).end('Build the TypeScript lessons first.');
  }
});

server.on('error', error => {
  console.error(error.message);
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => {
  console.log(`Listening on http://127.0.0.1:${server.address().port}`);
});
