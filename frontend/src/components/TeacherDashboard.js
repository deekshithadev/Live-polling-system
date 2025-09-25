import React, { useState, useEffect } from 'react';
import axios from 'axios';

const TeacherDashboard = ({ socket, onBack }) => {
  const [currentPoll, setCurrentPoll] = useState(null);
  const [polls, setPolls] = useState([]);
  const [showCreatePoll, setShowCreatePoll] = useState(false);
  const [pollTitle, setPollTitle] = useState('');
  const [questions, setQuestions] = useState([{ question: '', options: ['', '', '', ''] }]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [pollResults, setPollResults] = useState({});
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isPollActive, setIsPollActive] = useState(false);
  const [totalResponses, setTotalResponses] = useState(0);

  useEffect(() => {
    // Join as teacher
    socket.emit('teacher-join', { teacherId: socket.id });

    // Listen for poll creation
    socket.on('poll-created', (poll) => {
      setCurrentPoll(poll);
      setCurrentQuestionIndex(0);
      setIsPollActive(false);
      setTimeRemaining(0);
    });

    // Listen for question started
    socket.on('question-started', (data) => {
      setCurrentPoll(data.poll);
      setCurrentQuestionIndex(data.questionIndex);
      setIsPollActive(true);
      setTimeRemaining(data.timeLimit);
    });

    // Listen for results updates
    socket.on('results-updated', (data) => {
      setPollResults(data.results);
      setTotalResponses(data.totalResponses);
    });

    // Listen for question ended
    socket.on('question-ended', (data) => {
      setIsPollActive(false);
      setTimeRemaining(0);
      setPollResults(data.results);
    });

    // Get current poll on mount
    socket.emit('get-current-poll');

    return () => {
      socket.off('poll-created');
      socket.off('question-started');
      socket.off('results-updated');
      socket.off('question-ended');
    };
  }, [socket]);

  // Timer countdown
  useEffect(() => {
    let timer;
    if (isPollActive && timeRemaining > 0) {
      timer = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            setIsPollActive(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isPollActive, timeRemaining]);

  const createPoll = async () => {
    if (!pollTitle.trim() || questions.some(q => !q.question.trim())) {
      alert('Please fill in all required fields');
      return;
    }

    const pollData = {
      title: pollTitle,
      questions: questions.map(q => ({
        question: q.question,
        options: q.options.filter(opt => opt.trim() !== '')
      }))
    };

    try {
      socket.emit('create-poll', pollData);
      setShowCreatePoll(false);
      setPollTitle('');
      setQuestions([{ question: '', options: ['', '', '', ''] }]);
    } catch (error) {
      console.error('Error creating poll:', error);
    }
  };

  const startQuestion = (questionIndex) => {
    if (!currentPoll) return;

    socket.emit('start-question', questionIndex);
  };

  const endQuestion = () => {
    socket.emit('end-question');
  };

  const addQuestion = () => {
    setQuestions([...questions, { question: '', options: ['', '', '', ''] }]);
  };

  const updateQuestion = (index, field, value) => {
    const updatedQuestions = [...questions];
    if (field === 'question') {
      updatedQuestions[index].question = value;
    } else if (field.startsWith('option')) {
      const optionIndex = parseInt(field.split('-')[1]);
      updatedQuestions[index].options[optionIndex] = value;
    }
    setQuestions(updatedQuestions);
  };

  const removeQuestion = (index) => {
    if (questions.length > 1) {
      setQuestions(questions.filter((_, i) => i !== index));
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={onBack}
                className="btn-secondary flex items-center space-x-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                <span>Back</span>
              </button>
              <h1 className="text-2xl font-bold text-gray-900">Teacher Dashboard</h1>
              {isPollActive && (
                <div className="flex items-center space-x-2 text-green-600">
                  <div className="w-2 h-2 bg-green-500 rounded-full pulse"></div>
                  <span className="text-sm font-medium">LIVE</span>
                </div>
              )}
            </div>
            <button
              onClick={() => setShowCreatePoll(true)}
              className="btn-primary"
            >
              Create New Poll
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!currentPoll ? (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">No Active Poll</h2>
            <p className="text-gray-600 mb-6">Create a new poll to get started with live polling</p>
            <button
              onClick={() => setShowCreatePoll(true)}
              className="btn-primary"
            >
              Create Your First Poll
            </button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Poll Management */}
            <div className="space-y-6">
              <div className="card">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Poll: {currentPoll.title}</h2>
                <div className="space-y-4">
                  {currentPoll.questions.map((question, index) => (
                    <div
                      key={index}
                      className={`p-4 border rounded-lg ${
                        index === currentQuestionIndex ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-medium text-gray-900">
                          Q{index + 1}: {question.question}
                        </h3>
                        {index === currentQuestionIndex && isPollActive && (
                          <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                            Active
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-2 mb-3">
                        {question.options.map((option, optIndex) => (
                          <div key={optIndex} className="text-sm text-gray-600">
                            {String.fromCharCode(65 + optIndex)}. {option}
                          </div>
                        ))}
                      </div>
                      {index === currentQuestionIndex && (
                        <div className="flex space-x-2">
                          {!isPollActive ? (
                            <button
                              onClick={() => startQuestion(index)}
                              className="btn-success text-sm"
                            >
                              Start Question
                            </button>
                          ) : (
                            <button
                              onClick={endQuestion}
                              className="btn-danger text-sm"
                            >
                              End Question
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Timer */}
              {isPollActive && (
                <div className="card">
                  <div className="text-center">
                    <div className="timer text-4xl font-bold text-red-600 mb-2">
                      {formatTime(timeRemaining)}
                    </div>
                    <p className="text-gray-600">Time Remaining</p>
                    <div className="mt-4 text-sm text-gray-500">
                      Total Responses: {totalResponses}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Live Results */}
            <div className="space-y-6">
              <div className="card">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Live Results</h2>
                {isPollActive ? (
                  <div className="space-y-4">
                    {currentPoll.questions[currentQuestionIndex]?.options.map((option, index) => {
                      const count = pollResults[option] || 0;
                      const percentage = totalResponses > 0 ? (count / totalResponses) * 100 : 0;

                      return (
                        <div key={index} className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="font-medium text-gray-900">
                              {String.fromCharCode(65 + index)}. {option}
                            </span>
                            <span className="text-sm text-gray-600">
                              {count} ({percentage.toFixed(1)}%)
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-6">
                            <div
                              className="results-bar h-6 rounded-full flex items-center justify-center text-white text-sm font-medium"
                              style={{ width: `${percentage}%` }}
                            >
                              {percentage > 20 && count}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    {currentQuestionIndex >= 0 && pollResults && Object.keys(pollResults).length > 0 ? (
                      <div>
                        <p className="mb-4">Question Complete!</p>
                        <div className="space-y-3">
                          {currentPoll.questions[currentQuestionIndex]?.options.map((option, index) => {
                            const count = pollResults[option] || 0;
                            const percentage = totalResponses > 0 ? (count / totalResponses) * 100 : 0;

                            return (
                              <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                                <span>{String.fromCharCode(65 + index)}. {option}</span>
                                <span className="font-medium">{count} ({percentage.toFixed(1)}%)</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div>
                        <svg className="w-12 h-12 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                        <p>Start a question to see live results</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Create Poll Modal */}
      {showCreatePoll && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Create New Poll</h2>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Poll Title
                  </label>
                  <input
                    type="text"
                    value={pollTitle}
                    onChange={(e) => setPollTitle(e.target.value)}
                    className="input-field"
                    placeholder="Enter poll title..."
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-4">
                    <label className="block text-sm font-medium text-gray-700">
                      Questions
                    </label>
                    <button
                      onClick={addQuestion}
                      className="btn-secondary text-sm"
                    >
                      Add Question
                    </button>
                  </div>

                  {questions.map((question, qIndex) => (
                    <div key={qIndex} className="border border-gray-200 rounded-lg p-4 mb-4">
                      <div className="flex justify-between items-start mb-3">
                        <label className="block text-sm font-medium text-gray-700">
                          Question {qIndex + 1}
                        </label>
                        {questions.length > 1 && (
                          <button
                            onClick={() => removeQuestion(qIndex)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        )}
                      </div>

                      <input
                        type="text"
                        value={question.question}
                        onChange={(e) => updateQuestion(qIndex, 'question', e.target.value)}
                        className="input-field mb-3"
                        placeholder="Enter your question..."
                      />

                      <div className="space-y-2">
                        {question.options.map((option, oIndex) => (
                          <div key={oIndex} className="flex items-center space-x-2">
                            <span className="w-6 text-sm text-gray-500">
                              {String.fromCharCode(65 + oIndex)}.
                            </span>
                            <input
                              type="text"
                              value={option}
                              onChange={(e) => updateQuestion(qIndex, `option-${oIndex}`, e.target.value)}
                              className="input-field flex-1"
                              placeholder={`Option ${oIndex + 1}...`}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    onClick={() => setShowCreatePoll(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={createPoll}
                    className="btn-primary"
                  >
                    Create Poll
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherDashboard;
