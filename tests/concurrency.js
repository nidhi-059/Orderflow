// Start the server first. Two customers race for one item.
const base = 'http://localhost:3000/api';
const post = (path, body) => fetch(base + path, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

const product = await (await post('/products', { name: 'Last item', price: '100.00', stock: 1 })).json();
const order = { items: [{ productId: product.id, quantity: 1 }] };
const results = await Promise.all([post('/orders', order), post('/orders', order)]);
const statuses = results.map((r) => r.status).sort();
const { stock } = await (await fetch(`${base}/products/${product.id}`)).json();

console.log({ statuses, stock });
console.log(String(statuses) === '201,409' && stock === 0 ? 'PASS' : 'FAIL');
