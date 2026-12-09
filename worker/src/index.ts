import http from 'node:http';

const PORT = Number(process.env.PORT || 8787);

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', service: 'studioflow-packager-worker' }));
    return;
  }

  if (req.method === 'POST' && req.url === '/package') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        const payload = JSON.parse(body || '{}');
        const fileCount = Object.keys(payload.files || {}).length;
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            jobId: payload.jobId || `job-${Date.now()}`,
            status: 'ready',
            packagedFilesCount: fileCount
          })
        );
      } catch {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'JSON inválido en petición de empaquetado' }));
      }
    });
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Ruta no encontrada' }));
});

server.listen(PORT, () => {
  console.log(`Worker de empaquetado escuchando en http://localhost:${PORT}`);
});
