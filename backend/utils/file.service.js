import pdfParse from 'pdf-parse';
import fs from 'fs';
import path from 'path';

export const extractTextFromPDF = async (filePath) => {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    return data.text;
  } catch (error) {
    console.error('PDF parsing error:', error);
    throw new Error('Failed to parse PDF file');
  }
};

export const extractTextFromTXT = async (filePath) => {
  try {
    return fs.readFileSync(filePath, 'utf-8');
  } catch (error) {
    console.error('TXT reading error:', error);
    throw new Error('Failed to read text file');
  }
};

export const extractTextFromFile = async (filePath, fileType) => {
  if (fileType === 'pdf') {
    return await extractTextFromPDF(filePath);
  } else if (fileType === 'txt') {
    return await extractTextFromTXT(filePath);
  } else {
    throw new Error('Unsupported file type');
  }
};

export const deleteFile = async (filePath) => {
  try {
    const absolutePath = path.resolve(filePath);
    if (fs.existsSync(absolutePath)) {
      fs.unlinkSync(absolutePath);
    }
  } catch (error) {
    console.error('File deletion error:', error);
    throw new Error('Failed to delete file');
  }
};
