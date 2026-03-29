import express from 'express';
import { getOverview, getStats } from '../controllers/dashboard.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/overview', protect, getOverview);
router.get('/stats', protect, getStats);

export default router;
