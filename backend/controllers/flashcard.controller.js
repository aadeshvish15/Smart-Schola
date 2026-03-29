import Flashcard from '../models/Flashcard.model.js';

// @desc    Get all flashcards for user
// @route   GET /api/flashcards
// @access  Private
export const getFlashcards = async (req, res) => {
  try {
    const { documentId, favorites } = req.query;

    let query = { user: req.user._id };

    if (documentId) {
      query.document = documentId;
    }

    if (favorites === 'true') {
      query.isFavorite = true;
    }

    const flashcards = await Flashcard.find(query)
      .populate('document', 'originalName')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: flashcards.length,
      data: flashcards
    });
  } catch (error) {
    console.error('Get flashcards error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get single flashcard
// @route   GET /api/flashcards/:id
// @access  Private
export const getFlashcard = async (req, res) => {
  try {
    const flashcard = await Flashcard.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!flashcard) {
      return res.status(404).json({
        success: false,
        message: 'Flashcard not found'
      });
    }

    res.json({
      success: true,
      data: flashcard
    });
  } catch (error) {
    console.error('Get flashcard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Update flashcard review
// @route   PUT /api/flashcards/:id/review
// @access  Private
export const reviewFlashcard = async (req, res) => {
  try {
    const flashcard = await Flashcard.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!flashcard) {
      return res.status(404).json({
        success: false,
        message: 'Flashcard not found'
      });
    }

    flashcard.reviewCount += 1;
    flashcard.lastReviewed = new Date();
    await flashcard.save();

    res.json({
      success: true,
      message: 'Flashcard review recorded',
      data: flashcard
    });
  } catch (error) {
    console.error('Review flashcard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Toggle flashcard favorite
// @route   PUT /api/flashcards/:id/favorite
// @access  Private
export const toggleFavorite = async (req, res) => {
  try {
    const flashcard = await Flashcard.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!flashcard) {
      return res.status(404).json({
        success: false,
        message: 'Flashcard not found'
      });
    }

    flashcard.isFavorite = !flashcard.isFavorite;
    await flashcard.save();

    res.json({
      success: true,
      message: 'Favorite status updated',
      data: flashcard
    });
  } catch (error) {
    console.error('Toggle favorite error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Delete flashcard
// @route   DELETE /api/flashcards/:id
// @access  Private
export const deleteFlashcard = async (req, res) => {
  try {
    const flashcard = await Flashcard.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!flashcard) {
      return res.status(404).json({
        success: false,
        message: 'Flashcard not found'
      });
    }

    res.json({
      success: true,
      message: 'Flashcard deleted successfully'
    });
  } catch (error) {
    console.error('Delete flashcard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Delete all flashcards for a document
// @route   DELETE /api/flashcards/document/:documentId
// @access  Private
export const deleteFlashcardsByDocument = async (req, res) => {
  try {
    const { documentId } = req.params;

    const result = await Flashcard.deleteMany({
      document: documentId,
      user: req.user._id
    });

    res.json({
      success: true,
      message: 'Flashcards deleted successfully',
      count: result.deletedCount
    });
  } catch (error) {
    console.error('Delete flashcards error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
