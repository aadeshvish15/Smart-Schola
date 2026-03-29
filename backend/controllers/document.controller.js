import Document from '../models/Document.model.js';
import { extractTextFromFile, deleteFile } from '../utils/file.service.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// @desc    Upload a new document
// @route   POST /api/documents
// @access  Private
export const uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a file'
      });
    }

    const { originalname, filename, path: filePath, size } = req.file;
    const fileType = path.extname(originalname).toLowerCase().slice(1);

    // Extract text from file
    const extractedText = await extractTextFromFile(filePath, fileType);

    if (!extractedText || extractedText.trim().length === 0) {
      await deleteFile(filePath);
      return res.status(400).json({
        success: false,
        message: 'Could not extract text from file'
      });
    }

    // Create document record
    const document = await Document.create({
      user: req.user._id,
      filename,
      originalName: originalname,
      fileType,
      filePath,
      extractedText,
      fileSize: size
    });

    res.status(201).json({
      success: true,
      message: 'Document uploaded successfully',
      data: document
    });
  } catch (error) {
    console.error('Upload document error:', error);
    
    // Clean up file if database save fails
    if (req.file && req.file.path) {
      await deleteFile(req.file.path);
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error during upload'
    });
  }
};

// @desc    Get all documents for user
// @route   GET /api/documents
// @access  Private
export const getDocuments = async (req, res) => {
  try {
    const documents = await Document.find({ user: req.user._id })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: documents.length,
      data: documents
    });
  } catch (error) {
    console.error('Get documents error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get single document
// @route   GET /api/documents/:id
// @access  Private
export const getDocument = async (req, res) => {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Add file URL for viewing
    const fileUrl = `/uploads/${path.basename(document.filePath)}`;

    res.json({
      success: true,
      data: {
        ...document.toObject(),
        fileUrl
      }
    });
  } catch (error) {
    console.error('Get document error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Delete document
// @route   DELETE /api/documents/:id
// @access  Private
export const deleteDocument = async (req, res) => {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Delete physical file
    await deleteFile(document.filePath);

    // Delete document record
    await document.deleteOne();

    res.json({
      success: true,
      message: 'Document deleted successfully'
    });
  } catch (error) {
    console.error('Delete document error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
