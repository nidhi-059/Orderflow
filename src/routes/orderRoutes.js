import { Router } from 'express';
import * as c from '../controllers/orderController.js';
import { validateId, validateOrder } from '../middleware/validate.js';

const router = Router();
router.post('/', validateOrder, c.create);
router.get('/', c.list);
router.get('/:id', validateId, c.get);
export default router;
