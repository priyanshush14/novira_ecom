import { Router } from 'express';
import { getDashboardAnalytics, trackEvent } from '../controllers/analyticsController.js';
import { adminOnly, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/event', trackEvent);
router.get('/dashboard', protect, adminOnly, getDashboardAnalytics);

export default router;
