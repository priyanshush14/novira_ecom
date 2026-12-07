import { Router } from 'express';
import {
  addProductReview,
  createProduct,
  deleteProduct,
  getLowStockProducts,
  getProductByIdOrSlug,
  getProducts,
  updateProduct,
} from '../controllers/productController.js';
import { adminOnly, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', getProducts);
router.get('/low-stock', protect, adminOnly, getLowStockProducts);
router.get('/:idOrSlug', getProductByIdOrSlug);
router.post('/', protect, adminOnly, createProduct);
router.put('/:id', protect, adminOnly, updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);
router.post('/:id/reviews', addProductReview);

export default router;
