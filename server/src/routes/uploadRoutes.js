import { Router } from 'express';
import {
  deleteUploadedAsset,
  uploadImages,
  uploadModel3d,
} from '../controllers/uploadController.js';
import { adminOnly, protect } from '../middleware/authMiddleware.js';
import { uploadImagesMiddleware, uploadModel3dMiddleware } from '../middleware/uploadMiddleware.js';

const router = Router();

router.post('/images', protect, adminOnly, uploadImagesMiddleware.array('images', 4), uploadImages);
router.post('/model3d', protect, adminOnly, uploadModel3dMiddleware.single('model'), uploadModel3d);
router.delete('/', protect, adminOnly, deleteUploadedAsset);

export default router;
