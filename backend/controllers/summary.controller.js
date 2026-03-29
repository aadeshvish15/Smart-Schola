import Document from '../models/Document.model.js';
import Summary from '../models/Summary.model.js';
import { generateSummaryWithAI } from '../utils/ai.service.js';

// @desc    Generate or get summary for document
// @route   POST /api/ai/generate-summary
// @access  Private
export const generateSummary = async (req, res) => {
  try {
    const { documentId } = req.body;

    if (!documentId) {
      return res.status(400).json({
        success: false,
        message: 'Document ID is required'
      });
    }

    // Check if summary already exists
    const existingSummary = await Summary.findOne({
      document: documentId,
      user: req.user._id
    });

    if (existingSummary) {
      return res.json({
        success: true,
        message: 'Summary retrieved successfully',
        data: { 
          summary: existingSummary.content,
          isExisting: true
        }
      });
    }

    // Get document
    const document = await Document.findOne({
      _id: documentId,
      user: req.user._id
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Generate summary using AI
    const summary = await generateSummaryWithAI(document.extractedText);

    // Save summary to database
    await Summary.create({
      user: req.user._id,
      document: documentId,
      content: summary
    });

    res.json({
      success: true,
      message: 'Summary generated successfully',
      data: { 
        summary,
        isExisting: false
      }
    });
  } catch (error) {
    console.error('Generate summary error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to generate summary'
    });
  }
};

// @desc    Get summary for document
// @route   GET /api/ai/summary/:documentId
// @access  Private
export const getSummary = async (req, res) => {
  try {
    const { documentId } = req.params;

    const summary = await Summary.findOne({
      document: documentId,
      user: req.user._id
    });

    if (!summary) {
      return res.status(404).json({
        success: false,
        message: 'Summary not found'
      });
    }

    res.json({
      success: true,
      data: {
        summary: summary.content,
        createdAt: summary.createdAt,
        updatedAt: summary.updatedAt
      }
    });
  } catch (error) {
    console.error('Get summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Delete summary
// @route   DELETE /api/ai/summary/:documentId
// @access  Private
export const deleteSummary = async (req, res) => {
  try {
    const { documentId } = req.params;

    const summary = await Summary.findOneAndDelete({
      document: documentId,
      user: req.user._id
    });

    if (!summary) {
      return res.status(404).json({
        success: false,
        message: 'Summary not found'
      });
    }

    res.json({
      success: true,
      message: 'Summary deleted successfully'
    });
  } catch (error) {
    console.error('Delete summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
