import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { quizService } from '../services';
import DashboardLayout from '../components/DashboardLayout';
import LoadingSpinner from '../components/LoadingSpinner';

const Quizzes = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const fetchQuizzes = async () => {
    try {
      const response = await quizService.getAll();
      setQuizzes(response.data || []);
    } catch (err) {
      console.error('Failed to load quizzes');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this quiz?')) return;
    try {
      await quizService.delete(id);
      setQuizzes(quizzes.filter(quiz => quiz._id !== id));
    } catch (err) {
      console.error('Failed to delete quiz');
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

  return (
    <DashboardLayout>
      {quizzes.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
          <div className="text-6xl mb-4">❓</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Quizzes Yet</h3>
          <p className="text-gray-600 mb-6">
            Upload a document and generate a quiz to start testing your knowledge
          </p>
          <Link
            to="/documents"
            className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-8 py-3 rounded-xl font-medium hover:shadow-lg hover:shadow-emerald-200 transition inline-block"
          >
            Upload Document
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quizzes.map((quiz) => (
            <div
              key={quiz._id}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 line-clamp-1">{quiz.title}</h3>
                    <p className="text-sm text-gray-500">
                      {quiz.questions?.length || 0} questions
                    </p>
                  </div>
                </div>
              </div>

              <div className="text-sm text-gray-600 mb-4">
                <p className="line-clamp-2">
                  Based on: {quiz.document?.originalName || 'Document'}
                </p>
              </div>

              <div className="text-sm text-gray-500 mb-4">
                Created: {new Date(quiz.createdAt).toLocaleDateString()}
              </div>

              <div className="flex space-x-2">
                <Link
                  to={`/quizzes/${quiz._id}/take`}
                  className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-center py-2.5 rounded-xl text-sm font-medium hover:shadow-md transition"
                >
                  Take Quiz
                </Link>
                <button
                  onClick={() => handleDelete(quiz._id)}
                  className="px-4 py-2.5 border border-red-200 text-red-600 rounded-xl hover:bg-red-50 transition text-sm font-medium"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default Quizzes;
