import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { documentService, aiService, flashcardService, quizService } from '../services';
import DashboardLayout from '../components/DashboardLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import ChatInterface from '../components/ChatInterface';
import PDFViewer from '../components/PDFViewer';
import { QuizGenerationModal, FlashcardGenerationModal } from '../components/Modal';

const DocumentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [activeTab, setActiveTab] = useState('overview');

  // AI Generation states
  const [generating, setGenerating] = useState(false);
  const [summary, setSummary] = useState('');
  const [concept, setConcept] = useState('');
  const [explanation, setExplanation] = useState('');

  // Modal states
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [showFlashcardModal, setShowFlashcardModal] = useState(false);

  // Existing content states
  const [existingFlashcards, setExistingFlashcards] = useState([]);
  const [existingQuizzes, setExistingQuizzes] = useState([]);
  const [hasSummary, setHasSummary] = useState(false);

  useEffect(() => {
    fetchDocument();
    fetchExistingContent();
  }, [id]);

  const fetchDocument = async () => {
    try {
      const response = await documentService.getById(id);
      setDocument(response.data);
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to load document' });
    } finally {
      setLoading(false);
    }
  };

  const fetchExistingContent = async () => {
    try {
      // Fetch existing flashcards
      const flashcardsResponse = await flashcardService.getAll({ documentId: id });
      setExistingFlashcards(flashcardsResponse.data || []);

      // Fetch existing quizzes
      const quizzesResponse = await quizService.getAll({ documentId: id });
      setExistingQuizzes(quizzesResponse.data || []);

      // Fetch existing summary
      try {
        const summaryResponse = await aiService.getSummary(id);
        if (summaryResponse.data) {
          setSummary(summaryResponse.data.summary);
          setHasSummary(true);
        }
      } catch (err) {
        // Summary doesn't exist yet, that's okay
        console.log('No existing summary found');
      }
    } catch (err) {
      console.error('Failed to fetch existing content');
    }
  };

  const handleGenerateFlashcards = async (count = 10) => {
    setGenerating(true);
    try {
      await aiService.generateFlashcards(id, count);
      setMessage({ type: 'success', text: `Generated ${count} flashcards successfully!` });
      fetchExistingContent(); // Refresh the list
      setShowFlashcardModal(false);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to generate flashcards' });
    } finally {
      setGenerating(false);
    }
  };

  const handleGenerateQuiz = async (count = 5) => {
    setGenerating(true);
    try {
      await aiService.generateQuiz(id, count);
      setMessage({ type: 'success', text: `Generated quiz with ${count} questions successfully!` });
      fetchExistingContent(); // Refresh the list
      setShowQuizModal(false);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to generate quiz' });
    } finally {
      setGenerating(false);
    }
  };

  const handleGenerateSummary = async () => {
    setGenerating(true);
    try {
      const response = await aiService.generateSummary(id);
      setSummary(response.data.summary);
      setHasSummary(true);
      setMessage({ type: 'success', text: 'Summary generated successfully!' });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to generate summary' });
    } finally {
      setGenerating(false);
    }
  };

  const handleExplainConcept = async () => {
    if (!concept.trim()) {
      setMessage({ type: 'error', text: 'Please enter a concept to explain' });
      return;
    }

    setGenerating(true);
    try {
      const response = await aiService.explainConcept(id, concept);
      setExplanation(response.data.explanation);
      setMessage({ type: 'success', text: 'Concept explained successfully!' });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to explain concept' });
    } finally {
      setGenerating(false);
    }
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

  if (!document) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-gray-600">Document not found</p>
        </div>
      </DashboardLayout>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: '📋' },
    { id: 'pdf', label: 'View PDF', icon: '📖' },
    { id: 'flashcards', label: 'Flashcards', icon: '🃏', count: existingFlashcards.length },
    { id: 'quiz', label: 'Quiz', icon: '❓', count: existingQuizzes.length },
    { id: 'summary', label: 'Summary', icon: '📝' },
    { id: 'chat', label: 'AI Chat', icon: '💬' }
  ];

  return (
    <DashboardLayout>
      {/* Document Header */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">{document.originalName}</h1>
              <p className="text-sm text-gray-500 mt-1">
                Uploaded on {new Date(document.createdAt).toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })}
              </p>
            </div>
          </div>
          <div className="text-sm text-gray-500 bg-gray-100 px-3 py-1.5 rounded-lg uppercase font-medium">
            {document.fileType}
          </div>
        </div>
      </div>

      {message.text && (
        <div className={`mb-6 p-4 rounded-xl ${
          message.type === 'success'
            ? 'bg-green-50 text-green-700 border border-green-200'
            : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {message.text}
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition cursor-pointer"
             onClick={() => navigate('/flashcards')}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Flashcards</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{existingFlashcards.length}</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
              <span className="text-2xl">🃏</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition cursor-pointer"
             onClick={() => navigate('/quizzes')}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Quizzes</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{existingQuizzes.length}</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
              <span className="text-2xl">❓</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition cursor-pointer"
             onClick={() => setActiveTab('summary')}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Summary</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{hasSummary ? '✓' : '-'}</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-pink-600 rounded-xl flex items-center justify-center">
              <span className="text-2xl">📝</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="border-b border-gray-100">
          <nav className="flex overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-6 py-4 text-sm font-medium whitespace-nowrap border-b-2 transition ${
                  activeTab === tab.id
                    ? 'border-emerald-500 text-emerald-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
                {tab.count !== undefined && tab.count > 0 && (
                  <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full text-xs font-medium">
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Document Preview</h3>
                <div className="bg-gray-50 rounded-xl p-4 max-h-96 overflow-y-auto">
                  <p className="text-gray-700 whitespace-pre-wrap text-sm leading-relaxed">
                    {document.extractedText.substring(0, 2000)}...
                  </p>
                </div>
              </div>

              {/* Quick Actions */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Quick Actions</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <button
                    onClick={() => setActiveTab('flashcards')}
                    className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-6 py-4 rounded-xl font-medium hover:shadow-md transition flex items-center justify-center space-x-2"
                  >
                    <span>🃏</span>
                    <span>{existingFlashcards.length > 0 ? 'View Flashcards' : 'Generate Flashcards'}</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('quiz')}
                    className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-6 py-4 rounded-xl font-medium hover:shadow-md transition flex items-center justify-center space-x-2"
                  >
                    <span>❓</span>
                    <span>{existingQuizzes.length > 0 ? 'View Quizzes' : 'Generate Quiz'}</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('summary')}
                    className="bg-gradient-to-r from-orange-500 to-pink-600 text-white px-6 py-4 rounded-xl font-medium hover:shadow-md transition flex items-center justify-center space-x-2"
                  >
                    <span>📝</span>
                    <span>{hasSummary ? 'View Summary' : 'Generate Summary'}</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('chat')}
                    className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white px-6 py-4 rounded-xl font-medium hover:shadow-md transition flex items-center justify-center space-x-2"
                  >
                    <span>💬</span>
                    <span>AI Chat</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* PDF Viewer Tab */}
          {activeTab === 'pdf' && (
            <div className="space-y-4">
              {document.fileType === 'pdf' ? (
                <PDFViewer
                  fileUrl={`http://localhost:5000/uploads/${document.filename}`}
                  fileName={document.originalName}
                />
              ) : (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
                  <div className="text-6xl mb-4">📝</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Text Document
                  </h3>
                  <p className="text-gray-600 mb-6">
                    This is a text file. You can view the content in the Overview tab.
                  </p>
                  <button
                    onClick={() => setActiveTab('overview')}
                    className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-6 py-3 rounded-xl font-medium hover:shadow-md transition"
                  >
                    View Text Content
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Flashcards Tab */}
          {activeTab === 'flashcards' && (
            <div className="space-y-4">
              {existingFlashcards.length > 0 ? (
                <>
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-gray-900">
                      Your Flashcards ({existingFlashcards.length})
                    </h3>
                    <div className="flex space-x-3">
                      <button
                        onClick={() => navigate('/flashcards')}
                        className="px-4 py-2 text-sm text-emerald-600 hover:text-emerald-700 font-medium"
                      >
                        View All →
                      </button>
                      <button
                        onClick={() => setShowFlashcardModal(true)}
                        disabled={generating}
                        className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:shadow-md transition disabled:opacity-50"
                      >
                        {generating ? 'Generating...' : '+ Add More'}
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {existingFlashcards.slice(0, 4).map((flashcard) => (
                      <div
                        key={flashcard._id}
                        className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-4 border border-indigo-100"
                      >
                        <p className="text-sm font-medium text-gray-900 mb-2">
                          {flashcard.front}
                        </p>
                        <p className="text-sm text-gray-600 line-clamp-2">
                          {flashcard.back}
                        </p>
                      </div>
                    ))}
                  </div>
                  {existingFlashcards.length > 4 && (
                    <div className="text-center">
                      <button
                        onClick={() => navigate('/flashcards')}
                        className="text-emerald-600 hover:text-emerald-700 font-medium text-sm"
                      >
                        View all {existingFlashcards.length} flashcards →
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🃏</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    No Flashcards Yet
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Generate flashcards from this document to start studying
                  </p>
                  <button
                    onClick={() => setShowFlashcardModal(true)}
                    disabled={generating}
                    className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-8 py-3 rounded-xl font-medium hover:shadow-md transition disabled:opacity-50"
                  >
                    {generating ? 'Generating...' : 'Generate Flashcards'}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Quiz Tab */}
          {activeTab === 'quiz' && (
            <div className="space-y-4">
              {existingQuizzes.length > 0 ? (
                <>
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-gray-900">
                      Your Quizzes ({existingQuizzes.length})
                    </h3>
                    <div className="flex space-x-3">
                      <button
                        onClick={() => navigate('/quizzes')}
                        className="px-4 py-2 text-sm text-emerald-600 hover:text-emerald-700 font-medium"
                      >
                        View All →
                      </button>
                      <button
                        onClick={() => setShowQuizModal(true)}
                        disabled={generating}
                        className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:shadow-md transition disabled:opacity-50"
                      >
                        {generating ? 'Generating...' : '+ New Quiz'}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {existingQuizzes.map((quiz) => (
                      <div
                        key={quiz._id}
                        className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-4 border border-emerald-100"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center">
                              <span className="text-xl">❓</span>
                            </div>
                            <div>
                              <h4 className="font-semibold text-gray-900">{quiz.title}</h4>
                              <p className="text-sm text-gray-600">
                                {quiz.questions?.length || 0} questions
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => navigate(`/quizzes/${quiz._id}/take`)}
                            className="bg-white text-emerald-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-50 transition border border-emerald-200"
                          >
                            Take Quiz
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">❓</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    No Quizzes Yet
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Generate a quiz from this document to test your knowledge
                  </p>
                  <button
                    onClick={() => setShowQuizModal(true)}
                    disabled={generating}
                    className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-8 py-3 rounded-xl font-medium hover:shadow-md transition disabled:opacity-50"
                  >
                    {generating ? 'Generating...' : 'Generate Quiz'}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Summary Tab */}
          {activeTab === 'summary' && (
            <div className="space-y-4">
              {!summary && !hasSummary ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📝</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    No Summary Yet
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Generate a summary of this document using AI
                  </p>
                  <button
                    onClick={handleGenerateSummary}
                    disabled={generating}
                    className="bg-gradient-to-r from-orange-500 to-pink-600 text-white px-8 py-3 rounded-xl font-medium hover:shadow-md transition disabled:opacity-50"
                  >
                    {generating ? 'Generating...' : 'Generate Summary'}
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-gray-900">Document Summary</h3>
                    <button
                      onClick={handleGenerateSummary}
                      disabled={generating}
                      className="bg-gradient-to-r from-orange-500 to-pink-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:shadow-md transition disabled:opacity-50"
                    >
                      {generating ? 'Regenerating...' : 'Regenerate'}
                    </button>
                  </div>
                  <div className="bg-gradient-to-br from-orange-50 to-pink-50 rounded-xl p-6 border border-orange-100">
                    <div className="text-gray-700 whitespace-pre-wrap text-sm leading-relaxed">
                      {summary || 'Summary not available. Click "Regenerate" to create one.'}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Chat Tab */}
          {activeTab === 'chat' && (
            <ChatInterface documentId={id} />
          )}
        </div>
      </div>

      {/* Generation Modals */}
      <QuizGenerationModal
        isOpen={showQuizModal}
        onClose={() => setShowQuizModal(false)}
        onGenerate={handleGenerateQuiz}
        loading={generating}
      />
      <FlashcardGenerationModal
        isOpen={showFlashcardModal}
        onClose={() => setShowFlashcardModal(false)}
        onGenerate={handleGenerateFlashcards}
        loading={generating}
      />
    </DashboardLayout>
  );
};

export default DocumentDetails;
