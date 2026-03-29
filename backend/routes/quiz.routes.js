import express from 'express';
import {
  getQuizzes,
  getQuiz,
  submitQuiz,
  getQuizResults,
  getQuizResult,
  deleteQuiz
} from '../controllers/quiz.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/', protect, getQuizzes);
router.get('/results', protect, getQuizResults);
router.get('/results/:id', protect, getQuizResult);
router.get('/:id', protect, getQuiz);
router.post('/:id/submit', protect, submitQuiz);
router.delete('/:id', protect, deleteQuiz);

export default router;
