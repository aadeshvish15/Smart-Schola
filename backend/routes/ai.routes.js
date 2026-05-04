import express from "express";
import {
  generateFlashcards,
  generateQuiz,
  generateSummary,
  explainConcept,
  chat,
  getChatHistory,
  getChat,
  deleteChat,
} from "../controllers/ai.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/generate-flashcards", protect, generateFlashcards);
router.post("/generate-quiz", protect, generateQuiz);
router.post("/generate-summary", protect, generateSummary);
router.post("/explain-concept", protect, explainConcept);
router.post("/chat", protect, chat);
router.get("/chat-history/:documentId", protect, getChatHistory);
router.get("/chat/:chatId", protect, getChat);
router.delete("/chat/:chatId", protect, deleteChat);

export default router;
