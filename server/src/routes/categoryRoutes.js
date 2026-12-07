import { Router } from 'express';
import {
  createCategory,
  deleteCategory,
  getCategories,
  reorderCategories,
  updateCategory,
} from '../controllers/categoryController.js';
import { adminOnly, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', getCategories);
router.post('/', protect, adminOnly, createCategory);
router.put('/reorder', protect, adminOnly, reorderCategories);
router.put('/:id', protect, adminOnly, updateCategory);
router.delete('/:id', protect, adminOnly, deleteCategory);

export default router;
