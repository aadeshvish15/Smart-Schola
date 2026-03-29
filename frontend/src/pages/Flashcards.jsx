import { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { flashcardService } from '../services';
import DashboardLayout from '../components/DashboardLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import FlashcardViewer from '../components/FlashcardViewer';

const Flashcards = () => {
  const [flashcards, setFlashcards] = useState([]);
  const [groupedByDocument, setGroupedByDocument] = useState({});
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const [view, setView] = useState('documents'); // 'documents' or 'flashcards'
  const navigate = useNavigate();
  
  const favoritesOnly = searchParams.get('favorites') === 'true';

  useEffect(() => {
    fetchFlashcards();
  }, [favoritesOnly]);

  const fetchFlashcards = async () => {
    try {
      const response = await flashcardService.getAll({
        favorites: favoritesOnly ? 'true' : undefined
      });
      const data = response.data || [];
      setFlashcards(data);

      // Group by document
      const grouped = data.reduce((acc, flashcard) => {
        const docId = flashcard.document?._id || flashcard.document;
        const docName = flashcard.document?.originalName || 'Unknown Document';
        
        if (!acc[docId]) {
          acc[docId] = {
            documentName: docName,
            documentId: docId,
            flashcards: []
          };
        }
        acc[docId].flashcards.push(flashcard);
        return acc;
      }, {});
      
      setGroupedByDocument(grouped);
    } catch (err) {
      console.error('Failed to load flashcards');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectDocument = (docId) => {
    setSelectedDocument(docId);
    setView('flashcards');
  };

  const handleBackToDocuments = () => {
    setSelectedDocument(null);
    setView('documents');
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this flashcard?')) return;
    try {
      await flashcardService.delete(id);
      const updated = flashcards.filter(fc => fc._id !== id);
      setFlashcards(updated);
      
      // Re-group after deletion
      const grouped = updated.reduce((acc, flashcard) => {
        const docId = flashcard.document?._id || flashcard.document;
        const docName = flashcard.document?.originalName || 'Unknown Document';
        
        if (!acc[docId]) {
          acc[docId] = {
            documentName: docName,
            documentId: docId,
            flashcards: []
          };
        }
        acc[docId].flashcards.push(flashcard);
        return acc;
      }, {});
      setGroupedByDocument(grouped);
      
      // If last flashcard in selected document, go back
      if (selectedDocument && grouped[selectedDocument]?.flashcards.length === 0) {
        handleBackToDocuments();
      }
    } catch (err) {
      console.error('Failed to delete flashcard');
    }
  };

  const handleToggleFavorite = async (id) => {
    try {
      await flashcardService.toggleFavorite(id);
      const updated = flashcards.map(fc =>
        fc._id === id ? { ...fc, isFavorite: !fc.isFavorite } : fc
      );
      setFlashcards(updated);
      
      // Re-group after toggle
      const grouped = updated.reduce((acc, flashcard) => {
        const docId = flashcard.document?._id || flashcard.document;
        const docName = flashcard.document?.originalName || 'Unknown Document';
        
        if (!acc[docId]) {
          acc[docId] = {
            documentName: docName,
            documentId: docId,
            flashcards: []
          };
        }
        acc[docId].flashcards.push(flashcard);
        return acc;
      }, {});
      setGroupedByDocument(grouped);
    } catch (err) {
      console.error('Failed to update flashcard');
    }
  };

  const handleReview = (id, newReviewCount) => {
    const updated = flashcards.map(fc =>
      fc._id === id ? { ...fc, reviewCount: newReviewCount, lastReviewed: new Date().toISOString() } : fc
    );
    setFlashcards(updated);
    
    // Re-group after review
    const grouped = updated.reduce((acc, flashcard) => {
      const docId = flashcard.document?._id || flashcard.document;
      const docName = flashcard.document?.originalName || 'Unknown Document';
      
      if (!acc[docId]) {
        acc[docId] = {
          documentName: docName,
          documentId: docId,
          flashcards: []
        };
      }
      acc[docId].flashcards.push(flashcard);
      return acc;
    }, {});
    setGroupedByDocument(grouped);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <LoadingSpinner size="large" />
        </div>
      </DashboardLayout>
    );
  }

  // View: List of Documents
  if (view === 'documents') {
    const docCount = Object.keys(groupedByDocument).length;
    const totalCards = Object.values(groupedByDocument).reduce((sum, group) => sum + group.flashcards.length, 0);

    return (
      <DashboardLayout>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div className="flex-1">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
              {favoritesOnly ? 'Favorite Flashcards by Document' : 'Flashcards by Document'}
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {totalCards} {totalCards === 1 ? 'card' : 'cards'} from {docCount} {docCount === 1 ? 'document' : 'documents'}
            </p>
          </div>
          <Link
            to="/documents"
            className="w-full sm:w-auto bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-6 py-3 rounded-xl font-medium hover:shadow-md transition text-center"
          >
            Upload Document
          </Link>
        </div>

        {docCount === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
            <div className="text-6xl mb-4">🃏</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Flashcards Yet</h3>
            <p className="text-gray-600 mb-6">
              Upload a document and generate flashcards to start studying
            </p>
            <Link
              to="/documents"
              className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-8 py-3 rounded-xl font-medium hover:shadow-lg hover:shadow-emerald-200 transition inline-block"
            >
              Upload Document
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {Object.entries(groupedByDocument).map(([docId, group]) => (
              <div
                key={docId}
                onClick={() => handleSelectDocument(docId)}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-6 hover:shadow-lg hover:border-emerald-300 transition cursor-pointer"
              >
                <div className="flex items-center justify-between mb-3 sm:mb-4">
                  <div className="flex items-center space-x-2 sm:space-x-3">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center flex-shrink-0">
                      <span className="text-xl sm:text-2xl">📄</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-gray-900 line-clamp-1 text-sm sm:text-base">
                        {group.documentName}
                      </h3>
                      <p className="text-xs sm:text-sm text-gray-500">
                        {group.flashcards.length} {group.flashcards.length === 1 ? 'flashcard' : 'flashcards'}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between text-xs sm:text-sm text-gray-500 mb-3 sm:mb-4">
                  <span className="flex items-center space-x-1 min-w-0">
                    <span className="text-emerald-500 flex-shrink-0">★</span>
                    <span className="truncate">{group.flashcards.filter(fc => fc.isFavorite).length}</span>
                  </span>
                  <span className="flex items-center space-x-1 min-w-0">
                    <span className="text-indigo-500 flex-shrink-0">🃏</span>
                    <span className="truncate">{group.flashcards.filter(fc => fc.reviewCount > 0).length}</span>
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">
                    Click to view
                  </span>
                  <span className="text-emerald-600 font-medium text-xs sm:text-sm">
                    View →
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </DashboardLayout>
    );
  }

  // View: Flashcards for Selected Document
  const currentDoc = groupedByDocument[selectedDocument];
  const docFlashcards = currentDoc?.flashcards || [];

  return (
    <DashboardLayout>
      <div className="mb-4 sm:mb-6">
        <button
          onClick={handleBackToDocuments}
          className="flex items-center space-x-2 text-gray-600 hover:text-emerald-600 transition mb-3 sm:mb-4"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          <span className="font-medium text-sm sm:text-base">Back to Documents</span>
        </button>

        <div className="bg-gradient-to-r from-blue-500 to-cyan-600 rounded-2xl shadow-md p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
            <div className="flex items-center space-x-3 sm:space-x-4 w-full">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white/20 rounded-2xl flex items-center justify-center flex-shrink-0">
                <span className="text-xl sm:text-2xl">📄</span>
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-lg sm:text-2xl font-bold text-white truncate">
                  {currentDoc?.documentName || 'Document'}
                </h2>
                <p className="text-sm sm:text-base text-white/80">
                  {docFlashcards.length} {docFlashcards.length === 1 ? 'flashcard' : 'flashcards'}
                </p>
              </div>
            </div>
            <Link
              to={`/documents/${selectedDocument}`}
              className="w-full sm:w-auto px-4 sm:px-6 py-2 sm:py-3 bg-white/20 hover:bg-white/30 text-white rounded-xl font-medium transition text-center text-sm sm:text-base flex-shrink-0"
            >
              View Document →
            </Link>
          </div>
        </div>
      </div>

      {docFlashcards.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 sm:p-12 text-center">
          <div className="text-5xl sm:text-6xl mb-4">🃏</div>
          <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">No Flashcards</h3>
          <p className="text-sm sm:text-base text-gray-600">This document has no flashcards yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
          {docFlashcards.map((flashcard) => (
            <FlashcardViewer
              key={flashcard._id}
              flashcard={flashcard}
              onDelete={handleDelete}
              onToggleFavorite={handleToggleFavorite}
              onReview={handleReview}
            />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default Flashcards;
