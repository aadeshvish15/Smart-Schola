import Document from '../models/Document.model.js';
import Flashcard from '../models/Flashcard.model.js';
import Quiz from '../models/Quiz.model.js';
import QuizResult from '../models/QuizResult.model.js';

// @desc    Get dashboard overview
// @route   GET /api/dashboard/overview
// @access  Private
export const getOverview = async (req, res) => {
  try {
    const userId = req.user._id;

    // Get counts
    const totalDocuments = await Document.countDocuments({ user: userId });
    const totalFlashcards = await Flashcard.countDocuments({ user: userId });
    const totalQuizzes = await Quiz.countDocuments({ user: userId });
    const flashcardsToReview = await Flashcard.countDocuments({ 
      user: userId, 
      isFavorite: true 
    });

    // Get recent documents
    const recentDocuments = await Document.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('originalName createdAt');

    // Get recent quiz results
    const recentQuizResults = await QuizResult.find({ user: userId })
      .sort({ completedAt: -1 })
      .limit(5)
      .populate('quiz', 'title')
      .populate('document', 'originalName');

    // Calculate average quiz score
    const quizStats = await QuizResult.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: null,
          averageScore: { $avg: '$percentage' },
          totalAttempts: { $sum: 1 }
        }
      }
    ]);

    const averageQuizScore = quizStats.length > 0 
      ? Math.round(quizStats[0].averageScore) 
      : 0;
    const totalQuizAttempts = quizStats.length > 0 
      ? quizStats[0].totalAttempts 
      : 0;

    // Get flashcards due for review (not reviewed in last 7 days or never reviewed)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const flashcardsDueForReview = await Flashcard.countDocuments({
      user: userId,
      $or: [
        { lastReviewed: { $lt: sevenDaysAgo } },
        { lastReviewed: { $exists: false } }
      ]
    });

    res.json({
      success: true,
      data: {
        stats: {
          totalDocuments,
          totalFlashcards,
          totalQuizzes,
          totalQuizAttempts,
          averageQuizScore,
          flashcardsToReview: flashcardsDueForReview,
          favoriteFlashcards: flashcardsToReview
        },
        recentDocuments,
        recentQuizResults
      }
    });
  } catch (error) {
    console.error('Get overview error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get study statistics
// @route   GET /api/dashboard/stats
// @access  Private
export const getStats = async (req, res) => {
  try {
    const userId = req.user._id;

    // Flashcard stats
    const flashcardStats = await Flashcard.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          reviewed: { 
            $sum: { $cond: [{ $gt: ['$reviewCount', 0] }, 1, 0] } 
          },
          favorites: { 
            $sum: { $cond: ['$isFavorite', 1, 0] } 
          },
          totalReviews: { $sum: '$reviewCount' }
        }
      }
    ]);

    // Quiz stats by date (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const quizActivity = await QuizResult.aggregate([
      { 
        $match: { 
          user: userId,
          completedAt: { $gte: sevenDaysAgo }
        } 
      },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: '%Y-%m-%d', date: '$completedAt' } }
          },
          count: { $sum: 1 },
          averageScore: { $avg: '$percentage' }
        }
      },
      { $sort: { '_id.date': 1 } }
    ]);

    res.json({
      success: true,
      data: {
        flashcards: flashcardStats[0] || {
          total: 0,
          reviewed: 0,
          favorites: 0,
          totalReviews: 0
        },
        quizActivity
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
