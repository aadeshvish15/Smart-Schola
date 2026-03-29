import { useState } from 'react';
import { Link } from 'react-router-dom';
import { flashcardService } from '../services';

const FlashcardViewer = ({ flashcard, onDelete, onToggleFavorite, onReview }) => {
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(false);
  const [reviewCount, setReviewCount] = useState(flashcard.reviewCount || 0);
  const [lastReviewed, setLastReviewed] = useState(flashcard.lastReviewed);

  const handleFlip = () => {
    setFlipped(!flipped);
  };

  const handleReview = async () => {
    setLoading(true);
    try {
      await flashcardService.review(flashcard._id);
      // Update local state
      const newReviewCount = reviewCount + 1;
      setReviewCount(newReviewCount);
      setLastReviewed(new Date().toISOString());
      
      // Call parent callback if provided
      if (onReview) {
        onReview(flashcard._id, newReviewCount);
      }
    } catch (err) {
      console.error('Failed to record review');
    } finally {
      setLoading(false);
      setFlipped(false);
    }
  };

  const handleFavorite = async (e) => {
    e.stopPropagation();
    await onToggleFavorite(flashcard._id);
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    await onDelete(flashcard._id);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 px-4 py-3 flex justify-between items-center flex-shrink-0">
        <Link
          to={`/documents/${flashcard.document?._id || flashcard.document}`}
          className="text-white text-sm hover:underline truncate flex-1 font-medium"
          title={flashcard.document?.originalName || 'Document'}
        >
          📄 {flashcard.document?.originalName || 'Document'}
        </Link>
        <button
          onClick={handleFavorite}
          className={`ml-2 text-xl flex-shrink-0 ${
            flashcard.isFavorite ? 'text-yellow-300' : 'text-white/60 hover:text-yellow-300'
          }`}
          title={flashcard.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          {flashcard.isFavorite ? '★' : '☆'}
        </button>
      </div>

      {/* Flashcard Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Card Display - Fixed Height */}
        <div 
          className="flashcard-container cursor-pointer p-5 flex-1 min-h-[180px] flex items-center justify-center bg-white"
          onClick={handleFlip}
        >
          <div className={`flashcard w-full ${flipped ? 'flipped' : ''}`} style={{ height: '160px' }}>
            <div className="flashcard-front">
              <p className="text-base font-medium leading-relaxed line-clamp-4 px-2">{flashcard.front}</p>
            </div>
            <div className="flashcard-back">
              <p className="text-base font-medium leading-relaxed line-clamp-4 px-2">{flashcard.back}</p>
            </div>
          </div>
        </div>

        {/* Footer - Fixed at Bottom */}
        <div className="p-4 bg-gradient-to-r from-gray-50 to-gray-100 border-t border-gray-200 flex-shrink-0">
          {/* Review Info */}
          <div className="flex items-center justify-between text-xs text-gray-600 mb-3">
            <span className="flex items-center space-x-1 truncate">
              <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="truncate">Reviewed: {reviewCount} times</span>
            </span>
            {lastReviewed && (
              <span className="text-gray-500 flex-shrink-0 ml-2">
                {new Date(lastReviewed).toLocaleDateString()}
              </span>
            )}
          </div>
          
          {/* Action Buttons */}
          <div className="flex space-x-2">
            <button
              onClick={handleFlip}
              className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-600 text-white py-2 rounded-lg text-xs font-semibold hover:shadow-md transition whitespace-nowrap"
            >
              {flipped ? 'Show Question' : 'Show Answer'}
            </button>
            <button
              onClick={handleReview}
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600 text-white py-2 rounded-lg text-xs font-semibold hover:shadow-md transition disabled:opacity-50 whitespace-nowrap"
            >
              {loading ? '...' : 'Got It!'}
            </button>
            <button
              onClick={handleDelete}
              className="px-3 py-2 border border-red-200 bg-white text-red-600 rounded-lg hover:bg-red-50 transition text-sm font-medium flex-shrink-0"
              title="Delete flashcard"
            >
              🗑
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlashcardViewer;
