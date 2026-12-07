import { Router } from 'express';
import {
  bookVideoCallSlot,
  getAdminVideoCalls,
  getAvailableSlots,
  updateAdminSlot,
  upsertAdminSlot,
} from '../controllers/videoCallController.js';
import { adminOnly, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/available', getAvailableSlots);
router.post('/book', bookVideoCallSlot);
router.get('/', protect, adminOnly, getAdminVideoCalls);
router.post('/slots', protect, adminOnly, upsertAdminSlot);
router.put('/:id', protect, adminOnly, updateAdminSlot);

export default router;
