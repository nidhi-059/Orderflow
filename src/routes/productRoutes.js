import { Router } from 'express';
import * as c from '../controllers/productController.js';
import { validateId, validateProduct } from '../middleware/validate.js';

const router = Router();
router.get('/', c.list);
router.get('/:id', validateId, c.get);
router.post('/', validateProduct, c.create);
router.put('/:id', validateId, validateProduct, c.update);
export default router;
