import express from 'express';
import {
  getFlashcards,
  getFlashcard,
  reviewFlashcard,
  toggleFavorite,
  deleteFlashcard,
  deleteFlashcardsByDocument
} from '../controllers/flashcard.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/', protect, getFlashcards);
router.get('/:id', protect, getFlashcard);
router.put('/:id/review', protect, reviewFlashcard);
router.put('/:id/favorite', protect, toggleFavorite);
router.delete('/:id', protect, deleteFlashcard);
router.delete('/document/:documentId', protect, deleteFlashcardsByDocument);

export default router;
