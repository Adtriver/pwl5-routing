const users = [
  { id: 1, name: 'Alice', email: 'alice@email.com' },
  { id: 2, name: 'Bob', email: 'bob@email.com' },
  { id: 3, name: 'Charlie', email: 'charlie@email.com' },
];

// -------------------------------------------------------
// MIDDLEWARE: Logger & Request Timer
// Di Bun, middleware dibuat sebagai fungsi terpisah yang
// menerima Request dan fungsi handler, lalu mengukur
// durasi eksekusi handler tersebut.
// -------------------------------------------------------
async function withLogger(
  req: Request,
  handler: (req: Request) => Response
): Promise<Response> {
  const start = Date.now();
  const time = new Date().toLocaleTimeString();
  const method = req.method;
  const path = new URL(req.url).pathname;

  // Jalankan handler routing
  const response = handler(req);

  const duration = Date.now() - start;
  console.log(`[${time}] ${method} ${path} → ${response.status} (${duration}ms)`);

  return response;
}

// -------------------------------------------------------
// ROUTER: Semua logika routing dipindah ke fungsi sendiri
// agar terpisah dari middleware, kode lebih terorganisir.
// -------------------------------------------------------
function router(request: Request): Response {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;
  const segments = path.split('/');

  if (path === '/' && method === 'GET') {
    return new Response('<h1>Halaman Utama (Bun)</h1><p>Selamat datang di server Bun + TypeScript!</p>', {
      headers: { 'Content-Type': 'text/html' },
    });
  }
  else if (path === '/about' && method === 'GET') {
    return new Response('<h1>Tentang Kami (Bun)</h1><p>Routing manual dengan Bun sangat mudah!</p>', {
      headers: { 'Content-Type': 'text/html' },
    });
  }
  else if (path === '/api/users' && method === 'GET') {
    return new Response(JSON.stringify(users), {
      headers: { 'Content-Type': 'application/json' },
    });
  }
  else if (path === '/api/users' && method === 'POST') {
    return new Response(JSON.stringify({ message: 'User berhasil dibuat (Bun)' }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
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
      return new Response(JSON.stringify(user), {
        headers: { 'Content-Type': 'application/json' },
      });
    } else {
      return new Response(JSON.stringify({ message: `User dengan ID ${id} tidak ditemukan` }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  }
  else if (path === '/api/products' && method === 'GET') {
    return new Response(JSON.stringify([
      { id: 1, name: 'Laptop' },
      { id: 2, name: 'Mouse' }
    ]), {
      headers: { 'Content-Type': 'application/json' },
    });
  }
  else if (path === '/api/products' && method === 'POST') {
    return new Response(JSON.stringify({ message: 'Produk berhasil ditambahkan (Bun)' }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  else {
    return new Response('<h1>404 - Halaman Tidak Ditemukan (Bun)</h1>', {
      status: 404,
      headers: { 'Content-Type': 'text/html' },
    });
  }
}

const server = Bun.serve({
  port: 3001,
  // fetch sekarang hanya bertugas memanggil middleware
  async fetch(request) {
    return await withLogger(request, router);
  },
});

console.log(`Server Bun berjalan di http://localhost:${server.port}`);