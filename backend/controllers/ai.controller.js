import Document from "../models/Document.model.js";
import Flashcard from "../models/Flashcard.model.js";
import Quiz from "../models/Quiz.model.js";
import ChatHistory from "../models/ChatHistory.model.js";
import {
  generateFlashcardsWithAI,
  generateQuizWithAI,
  generateSummaryWithAI,
  explainConceptWithAI,
  chatWithDocument,
} from "../utils/ai.service.js";

// @desc    Generate flashcards from document
// @route   POST /api/ai/generate-flashcards
// @access  Private
export const generateFlashcards = async (req, res) => {
  try {
    const { documentId, count = 10 } = req.body;

    if (!documentId) {
      return res.status(400).json({
        success: false,
        message: "Document ID is required",
      });
    }

    // Get document
    const document = await Document.findOne({
      _id: documentId,
      user: req.user._id,
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    // Generate flashcards using AI
    const flashcardsData = await generateFlashcardsWithAI(
      document.extractedText,
      count,
    );

    // Save flashcards to database
    const flashcards = await Flashcard.insertMany(
      flashcardsData.map((fc) => ({
        user: req.user._id,
        document: documentId,
        front: fc.front,
        back: fc.back,
      })),
    );

    res.json({
      success: true,
      message: "Flashcards generated successfully",
      count: flashcards.length,
      data: flashcards,
    });
  } catch (error) {
    console.error("Generate flashcards error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to generate flashcards",
    });
  }
};

// @desc    Generate quiz from document
// @route   POST /api/ai/generate-quiz
// @access  Private
export const generateQuiz = async (req, res) => {
  try {
    const { documentId, count = 5 } = req.body;

    if (!documentId) {
      return res.status(400).json({
        success: false,
        message: "Document ID is required",
      });
    }

    // Get document
    const document = await Document.findOne({
      _id: documentId,
      user: req.user._id,
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    // Generate quiz using AI
    const quizData = await generateQuizWithAI(document.extractedText, count);

    // Save quiz to database
    const quiz = await Quiz.create({
      user: req.user._id,
      document: documentId,
      title: `Quiz for ${document.originalName}`,
      questions: quizData,
    });

    res.json({
      success: true,
      message: "Quiz generated successfully",
      data: quiz,
    });
  } catch (error) {
    console.error("Generate quiz error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to generate quiz",
    });
  }
};

// @desc    Generate summary from document
// @route   POST /api/ai/generate-summary
// @access  Private
export const generateSummary = async (req, res) => {
  try {
    const { documentId } = req.body;

    if (!documentId) {
      return res.status(400).json({
        success: false,
        message: "Document ID is required",
      });
    }

    // Get document
    const document = await Document.findOne({
      _id: documentId,
      user: req.user._id,
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    // Generate summary using AI
    const summary = await generateSummaryWithAI(document.extractedText);

    res.json({
      success: true,
      message: "Summary generated successfully",
      data: { summary },
    });
  } catch (error) {
    console.error("Generate summary error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to generate summary",
    });
  }
};

// @desc    Explain a concept from document
// @route   POST /api/ai/explain-concept
// @access  Private
export const explainConcept = async (req, res) => {
  try {
    const { documentId, concept } = req.body;

    if (!documentId || !concept) {
      return res.status(400).json({
        success: false,
        message: "Document ID and concept are required",
      });
    }

    // Get document
    const document = await Document.findOne({
      _id: documentId,
      user: req.user._id,
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    // Explain concept using AI
    const explanation = await explainConceptWithAI(
      document.extractedText,
      concept,
    );

    res.json({
      success: true,
      message: "Concept explained successfully",
      data: { explanation },
    });
  } catch (error) {
    console.error("Explain concept error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to explain concept",
    });
  }
};

// @desc    Chat with document
// @route   POST /api/ai/chat
// @access  Private
export const chat = async (req, res) => {
  try {
    const { documentId, message, chatId } = req.body;

    if (!documentId || !message) {
      return res.status(400).json({
        success: false,
        message: "Document ID and message are required",
      });
    }

    // Get document
    const document = await Document.findOne({
      _id: documentId,
      user: req.user._id,
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    // Get or create chat history
    let chatHistory;
    let previousMessages = [];

    if (chatId) {
      chatHistory = await ChatHistory.findOne({
        _id: chatId,
        user: req.user._id,
      });

      if (chatHistory) {
        previousMessages = chatHistory.messages.slice(-10); // Last 10 messages
      }
    }

    if (!chatHistory) {
      chatHistory = await ChatHistory.create({
        user: req.user._id,
        document: documentId,
        title: message.substring(0, 50) + (message.length > 50 ? "..." : ""),
        messages: [],
      });
    }

    // Add user message to history
    chatHistory.messages.push({
      role: "user",
      content: message,
    });

    // Get AI response
    const aiResponse = await chatWithDocument(
      document.extractedText,
      message,
      previousMessages,
    );

    // Add AI response to history
    chatHistory.messages.push({
      role: "assistant",
      content: aiResponse,
    });

    await chatHistory.save();

    res.json({
      success: true,
      message: "Chat response generated successfully",
      data: {
        chatId: chatHistory._id,
        userMessage: message,
        aiResponse,
      },
    });
  } catch (error) {
    console.error("Chat error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to process chat message",
    });
  }
};

// @desc    Get chat history for document
// @route   GET /api/ai/chat-history/:documentId
// @access  Private
export const getChatHistory = async (req, res) => {
  try {
    const { documentId } = req.params;

    const chats = await ChatHistory.find({
      document: documentId,
      user: req.user._id,
    }).sort({ updatedAt: -1 });

    res.json({
      success: true,
      count: chats.length,
      data: chats,
    });
  } catch (error) {
    console.error("Get chat history error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// @desc    Get single chat session
// @route   GET /api/ai/chat/:chatId
// @access  Private
export const getChat = async (req, res) => {
  try {
    const { chatId } = req.params;

    const chat = await ChatHistory.findOne({
      _id: chatId,
      user: req.user._id,
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found",
      });
    }

    res.json({
      success: true,
      data: chat,
    });
  } catch (error) {
    console.error("Get chat error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// @desc    Delete chat session
// @route   DELETE /api/ai/chat/:chatId
// @access  Private
export const deleteChat = async (req, res) => {
  try {
    const { chatId } = req.params;

    const chat = await ChatHistory.findOneAndDelete({
      _id: chatId,
      user: req.user._id,
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found",
      });
    }

    res.json({
      success: true,
      message: "Chat deleted successfully",
    });
  } catch (error) {
    console.error("Delete chat error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
