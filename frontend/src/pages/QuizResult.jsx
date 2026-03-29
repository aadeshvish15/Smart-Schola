import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { quizService } from '../services';
import DashboardLayout from '../components/DashboardLayout';
import LoadingSpinner from '../components/LoadingSpinner';

const QuizResult = () => {
  const { id } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResult();
  }, [id]);

  const fetchResult = async () => {
    try {
      const response = await quizService.getResult(id);
      setResult(response.data);
    } catch (err) {
      console.error('Failed to load quiz results');
    } finally {
      setLoading(false);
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

  if (!result) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-gray-600">Result not found</p>
        </div>
      </DashboardLayout>
    );
  }

  const getScoreColor = (percentage) => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreMessage = (percentage) => {
    if (percentage >= 80) return '🏆 Excellent!';
    if (percentage >= 60) return '👍 Good job!';
    return '💪 Keep studying!';
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl">
        {/* Score Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-6 text-center">
          <div className="text-6xl mb-4">
            {result.percentage >= 80 ? '🏆' : result.percentage >= 60 ? '⭐' : '💪'}
          </div>
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">
            {getScoreMessage(result.percentage)}
          </h1>
          <p className={`text-5xl font-bold ${getScoreColor(result.percentage)} mb-4`}>
            {result.percentage}%
          </p>
          <p className="text-gray-600">
            You scored {result.score} out of {result.totalQuestions}
          </p>
          
          <div className="mt-6 flex justify-center space-x-4">
            <Link
              to="/quizzes"
              className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-medium hover:shadow-md transition"
            >
              Back to Quizzes
            </Link>
            <Link
              to={`/documents/${result.document?._id}`}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition"
            >
              Review Document
            </Link>
          </div>
        </div>

        {/* Quiz Info */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quiz Details</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-gray-500">Quiz</p>
              <p className="font-medium text-gray-900">{result.quiz?.title || 'Quiz'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Document</p>
              <p className="font-medium text-gray-900">{result.document?.originalName || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Date</p>
              <p className="font-medium text-gray-900">
                {new Date(result.completedAt).toLocaleDateString('en-GB')}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Time</p>
              <p className="font-medium text-gray-900">
                {new Date(result.completedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        </div>

        {/* Answers Review */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Answer Review</h2>
          
          <div className="space-y-4">
            {result.answers.map((answer, index) => {
              const question = result.quiz?.questions[index];
              if (!question) return null;

              return (
                <div
                  key={index}
                  className={`p-4 rounded-xl border-2 ${
                    answer.isCorrect
                      ? 'border-green-200 bg-green-50'
                      : 'border-red-200 bg-red-50'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-medium text-gray-900">
                      Question {index + 1}
                    </h3>
                    <span
                      className={`text-sm font-medium ${
                        answer.isCorrect ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {answer.isCorrect ? '✓ Correct' : '✗ Incorrect'}
                    </span>
                  </div>
                  
                  <p className="text-gray-900 mb-3 text-sm">{question.questionText}</p>
                  
                  <div className="space-y-2">
                    {question.options.map((option, optIndex) => (
                      <div
                        key={optIndex}
                        className={`p-2.5 rounded-lg text-sm ${
                          optIndex === question.correctAnswer
                            ? 'bg-green-200 text-green-800'
                            : optIndex === answer.selectedAnswer && !answer.isCorrect
                            ? 'bg-red-200 text-red-800'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {option}
                        {optIndex === question.correctAnswer && ' ✓'}
                        {optIndex === answer.selectedAnswer && !answer.isCorrect && ' (Your answer)'}
                      </div>
                    ))}
                  </div>

                  {question.explanation && (
                    <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm text-blue-800">
                        <strong>Explanation:</strong> {question.explanation}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default QuizResult;
