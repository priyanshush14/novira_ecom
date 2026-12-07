import { Router } from 'express';
import {
  createOrder,
  getOrders,
  trackOrder,
  updateOrderStatus,
} from '../controllers/orderController.js';
import { adminOnly, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/track', trackOrder);
router.post('/', createOrder);
router.get('/', protect, adminOnly, getOrders);
router.put('/:id/status', protect, adminOnly, updateOrderStatus);

export default router;
