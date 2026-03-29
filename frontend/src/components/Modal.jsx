import { useState } from 'react';
import LoadingSpinner from './LoadingSpinner';

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-fade-in">
        <div className="p-6 border-b border-gray-100">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-900">{title}</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl transition"
            >
              ✕
            </button>
          </div>
        </div>
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
};

export const QuizGenerationModal = ({ isOpen, onClose, onGenerate, loading }) => {
  const [questionCount, setQuestionCount] = useState(5);

  const handleSubmit = (e) => {
    e.preventDefault();
    onGenerate(questionCount);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Generate Quiz">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
              <span className="text-2xl">❓</span>
            </div>
            <div>
              <p className="text-sm text-gray-600">Create a quiz from this document</p>
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-6">
            <label htmlFor="questionCount" className="block text-sm font-medium text-gray-700 mb-4">
              Number of Questions
            </label>
            
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setQuestionCount(Math.max(1, questionCount - 1))}
                className="w-12 h-12 rounded-xl border-2 border-gray-300 hover:border-emerald-500 flex items-center justify-center text-xl font-bold text-gray-700 hover:text-emerald-600 transition"
              >
                −
              </button>
              
              <div className="text-center">
                <span className="text-5xl font-bold text-gray-900">{questionCount}</span>
                <p className="text-sm text-gray-500 mt-1">questions</p>
              </div>
              
              <button
                type="button"
                onClick={() => setQuestionCount(Math.min(20, questionCount + 1))}
                className="w-12 h-12 rounded-xl border-2 border-gray-300 hover:border-emerald-500 flex items-center justify-center text-xl font-bold text-gray-700 hover:text-emerald-600 transition"
              >
                +
              </button>
            </div>

            {/* Quick Select Buttons */}
            <div className="mt-6">
              <p className="text-xs text-gray-500 mb-2">Quick select:</p>
              <div className="flex space-x-2">
                {[3, 5, 10, 15, 20].map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setQuestionCount(count)}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${
                      questionCount === count
                        ? 'bg-emerald-500 text-white'
                        : 'bg-white border border-gray-300 text-gray-700 hover:border-emerald-500'
                    }`}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p className="text-xs text-gray-500 mt-4">
            💡 Tip: Start with 5-10 questions for a quick review, or generate more for comprehensive testing.
          </p>
        </div>

        <div className="flex space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-medium hover:shadow-md transition disabled:opacity-50"
          >
            {loading ? <LoadingSpinner size="small" /> : 'Generate Quiz'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export const FlashcardGenerationModal = ({ isOpen, onClose, onGenerate, loading }) => {
  const [cardCount, setCardCount] = useState(10);

  const handleSubmit = (e) => {
    e.preventDefault();
    onGenerate(cardCount);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Generate Flashcards">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
              <span className="text-2xl">🃏</span>
            </div>
            <div>
              <p className="text-sm text-gray-600">Create flashcards from this document</p>
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-6">
            <label htmlFor="cardCount" className="block text-sm font-medium text-gray-700 mb-4">
              Number of Flashcards
            </label>
            
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setCardCount(Math.max(5, cardCount - 5))}
                className="w-12 h-12 rounded-xl border-2 border-gray-300 hover:border-indigo-500 flex items-center justify-center text-xl font-bold text-gray-700 hover:text-indigo-600 transition"
              >
                −
              </button>
              
              <div className="text-center">
                <span className="text-5xl font-bold text-gray-900">{cardCount}</span>
                <p className="text-sm text-gray-500 mt-1">flashcards</p>
              </div>
              
              <button
                type="button"
                onClick={() => setCardCount(Math.min(50, cardCount + 5))}
                className="w-12 h-12 rounded-xl border-2 border-gray-300 hover:border-indigo-500 flex items-center justify-center text-xl font-bold text-gray-700 hover:text-indigo-600 transition"
              >
                +
              </button>
            </div>

            {/* Quick Select Buttons */}
            <div className="mt-6">
              <p className="text-xs text-gray-500 mb-2">Quick select:</p>
              <div className="flex space-x-2">
                {[10, 20, 30, 40, 50].map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setCardCount(count)}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${
                      cardCount === count
                        ? 'bg-indigo-500 text-white'
                        : 'bg-white border border-gray-300 text-gray-700 hover:border-indigo-500'
                    }`}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p className="text-xs text-gray-500 mt-4">
            💡 Tip: 10-20 flashcards are perfect for a quick study session.
          </p>
        </div>

        <div className="flex space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-medium hover:shadow-md transition disabled:opacity-50"
          >
            {loading ? <LoadingSpinner size="small" /> : 'Generate Flashcards'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default Modal;
