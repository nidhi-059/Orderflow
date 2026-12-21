import express from 'express';
import { fileURLToPath } from 'node:url';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import { errorHandler } from './middleware/errors.js';

const app = express();
app.use(express.static(fileURLToPath(new URL('../public', import.meta.url))));
app.use(express.json());
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
app.use(errorHandler); // Express 5 forwards async errors here
export default app;
