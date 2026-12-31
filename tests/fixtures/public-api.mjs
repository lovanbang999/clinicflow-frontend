/**
 * The public pages are written by the server, where a test cannot answer for
 * the backend. This small one does, with answers recorded from `yarn db:seed`.
 */
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';

const answers = JSON.parse(readFileSync(new URL('./public-api.json', import.meta.url), 'utf8'));
const port = Number(process.argv[2] ?? 3006);

createServer((request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  const language = request.headers['accept-language']?.startsWith('vi') ? 'vi' : 'en';
  const data = answers[language][pathname.replace('/api', '')];
  response.writeHead(data || pathname === '/' ? 200 : 404, { 'content-type': 'application/json' });
  response.end(JSON.stringify({ data }));
}).listen(port, '127.0.0.1');
