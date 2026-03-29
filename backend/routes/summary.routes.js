import express from 'express';
import {
  generateSummary,
  getSummary,
  deleteSummary
} from '../controllers/summary.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/generate-summary', protect, generateSummary);
router.get('/summary/:documentId', protect, getSummary);
router.delete('/summary/:documentId', protect, deleteSummary);

export default router;
