import * as http from 'http';

const PORT = 3000;

const users = [
  { id: 1, name: 'Alice', email: 'alice@email.com' },
  { id: 2, name: 'Bob', email: 'bob@email.com' },
  { id: 3, name: 'Charlie', email: 'charlie@email.com' },
];

// -------------------------------------------------------
// MIDDLEWARE: Logger & Request Timer
// Fungsi ini membungkus res.end() asli agar kita bisa
// mencatat durasi eksekusi setelah response dikirim.
// -------------------------------------------------------
function applyMiddleware(
  req: http.IncomingMessage,
  res: http.ServerResponse
): void {
  const start = Date.now();
  const time = new Date().toLocaleTimeString();

  // Simpan referensi ke res.end() yang asli
  const originalEnd = res.end.bind(res);

  // Timpa res.end() dengan versi kita sendiri
  (res as any).end = (...args: any[]) => {
    const duration = Date.now() - start;
    console.log(`[${time}] ${req.method} ${req.url} → ${res.statusCode} (${duration}ms)`);
    return originalEnd(...args);
  };
}

const server = http.createServer((req, res) => {
  // Jalankan middleware di awal, sebelum routing
  applyMiddleware(req, res);

  const url = req.url || '/';
  const method = req.method || 'GET';
  const segments = url.split('/');

  if (url === '/' && method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end('<h1>Halaman Utama</h1><p>Selamat datang di server Node.js + TypeScript!</p>');
  }
  else if (url === '/about' && method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end('<h1>Tentang Kami</h1><p>Ini adalah contoh routing manual sederhana.</p>');
  }
  else if (url === '/api/users' && method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(users));
  }
  else if (url === '/api/users' && method === 'POST') {
    res.writeHead(201, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'User berhasil dibuat (contoh)' }));
  }
  else if (
    segments[1] === 'api' &&
    segments[2] === 'users' &&
    segments[3] !== undefined &&
    method === 'GET'
  ) {
    const id = parseInt(segments[3]);
    const user = users.find(u => u.id === id);

    if (user) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(user));
    } else {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: `User dengan ID ${id} tidak ditemukan` }));
    }
  }
  else if (url === '/api/products' && method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify([
      { id: 1, name: 'Laptop' },
      { id: 2, name: 'Mouse' }
    ]));
  }
  else if (url === '/api/products' && method === 'POST') {
    res.writeHead(201, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'Produk berhasil ditambahkan (contoh)' }));
  }
  else {
    res.writeHead(404, { 'Content-Type': 'text/html' });
    res.end('<h1>404 - Halaman Tidak Ditemukan</h1>');
  }
});

server.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});