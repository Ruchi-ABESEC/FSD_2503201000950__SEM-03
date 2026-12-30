const http = require('http');

const PORT = 5000;

let items = [
  { id: 1, name: 'Notebook', price: 50 },
  { id: 2, name: 'Pen', price: 20 }
];

const sendJSON = (res, statusCode, data) => {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
};

const server = http.createServer((req, res) => {
  const { method, url } = req;

  if (url === '/items' && method === 'GET') {
    return sendJSON(res, 200, items);
  }

  if (url === '/items' && method === 'POST') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        const newItem = JSON.parse(body);
        newItem.id = items.length ? items[items.length - 1].id + 1 : 1;
        items.push(newItem);
        sendJSON(res, 201, { message: 'Item created', item: newItem });
      } catch {
        sendJSON(res, 400, { message: 'Invalid JSON' });
      }
    });
    return;
  }

  if (url.startsWith('/items/') && method === 'PUT') {
    const id = parseInt(url.split('/')[2], 10);
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        const updates = JSON.parse(body);
        const index = items.findIndex(item => item.id === id);
        if (index === -1) {
          return sendJSON(res, 404, { message: 'Item not found' });
        }
        items[index] = { ...items[index], ...updates, id };
        sendJSON(res, 200, { message: 'Item updated', item: items[index] });
      } catch {
        sendJSON(res, 400, { message: 'Invalid JSON' });
      }
    });
    return;
  }

  if (url.startsWith('/items/') && method === 'DELETE') {
    const id = parseInt(url.split('/')[2], 10);
    const index = items.findIndex(item => item.id === id);
    if (index === -1) {
      return sendJSON(res, 404, { message: 'Item not found' });
    }
    const deleted = items.splice(index, 1)[0];
    return sendJSON(res, 200, { message: 'Item deleted', item: deleted });
  }

  sendJSON(res, 404, { message: 'Route not found' });
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/`);
});
