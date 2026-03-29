import Quiz from '../models/Quiz.model.js';
import QuizResult from '../models/QuizResult.model.js';

// @desc    Get all quizzes for user
// @route   GET /api/quizzes
// @access  Private
export const getQuizzes = async (req, res) => {
  try {
    const { documentId } = req.query;

    let query = { user: req.user._id };

    if (documentId) {
      query.document = documentId;
    }

    const quizzes = await Quiz.find(query)
      .populate('document', 'originalName')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: quizzes.length,
      data: quizzes
    });
  } catch (error) {
    console.error('Get quizzes error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get single quiz
// @route   GET /api/quizzes/:id
// @access  Private
export const getQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    res.json({
      success: true,
      data: quiz
    });
  } catch (error) {
    console.error('Get quiz error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Submit quiz answers
// @route   POST /api/quizzes/:id/submit
// @access  Private
export const submitQuiz = async (req, res) => {
  try {
    const { answers } = req.body;

    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        message: 'Answers array is required'
      });
    }

    const quiz = await Quiz.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    // Grade the quiz
    let correctCount = 0;
    const gradedAnswers = answers.map((answer, index) => {
      const question = quiz.questions[index];
      const isCorrect = answer.selectedAnswer === question.correctAnswer;
      
      if (isCorrect) {
        correctCount++;
      }

      return {
        questionIndex: index,
        selectedAnswer: answer.selectedAnswer,
        isCorrect
      };
    });

    const score = correctCount;
    const totalQuestions = quiz.questions.length;
    const percentage = Math.round((correctCount / totalQuestions) * 100);

    // Save result
    const result = await QuizResult.create({
      user: req.user._id,
      quiz: quiz._id,
      document: quiz.document,
      score,
      totalQuestions,
      percentage,
      answers: gradedAnswers
    });

    res.json({
      success: true,
      message: 'Quiz submitted successfully',
      data: {
        result,
        correctAnswers: quiz.questions.map((q, i) => ({
          questionIndex: i,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation
        }))
      }
    });
  } catch (error) {
    console.error('Submit quiz error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get quiz results for user
// @route   GET /api/quizzes/results
// @access  Private
export const getQuizResults = async (req, res) => {
  try {
    const { quizId } = req.query;

    let query = { user: req.user._id };

    if (quizId) {
      query.quiz = quizId;
    }

    const results = await QuizResult.find(query)
      .populate('quiz', 'title')
      .populate('document', 'originalName')
      .sort({ completedAt: -1 });

    res.json({
      success: true,
      count: results.length,
      data: results
    });
  } catch (error) {
    console.error('Get quiz results error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get single quiz result
// @route   GET /api/quizzes/results/:id
// @access  Private
export const getQuizResult = async (req, res) => {
  try {
    const result = await QuizResult.findOne({
      _id: req.params.id,
      user: req.user._id
    })
      .populate('quiz')
      .populate('document');

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Result not found'
      });
    }

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Get quiz result error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Delete quiz
// @route   DELETE /api/quizzes/:id
// @access  Private
export const deleteQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    // Also delete associated results
    await QuizResult.deleteMany({ quiz: quiz._id });

    res.json({
      success: true,
      message: 'Quiz deleted successfully'
    });
  } catch (error) {
    console.error('Delete quiz error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
