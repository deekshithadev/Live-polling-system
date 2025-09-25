import React, { useState, useEffect } from 'react';

const StudentDashboard = ({ socket, onBack }) => {
  const [studentName, setStudentName] = useState('');
  const [hasJoined, setHasJoined] = useState(false);
  const [currentPoll, setCurrentPoll] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [hasAnswered, setHasAnswered] = useState(false);
  const [pollResults, setPollResults] = useState({});
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isPollActive, setIsPollActive] = useState(false);
  const [totalResponses, setTotalResponses] = useState(0);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    // Check if student has already joined (from localStorage)
    const savedName = localStorage.getItem('studentName');
    if (savedName) {
      setStudentName(savedName);
      joinPoll(savedName);
    }

    // Listen for poll creation
    socket.on('poll-created', (poll) => {
      setCurrentPoll(poll);
      setCurrentQuestionIndex(0);
      setIsPollActive(false);
      setTimeRemaining(0);
      setHasAnswered(false);
      setSelectedAnswer('');
      setShowResults(false);
    });

    // Listen for question started
    socket.on('question-started', (data) => {
      setCurrentPoll(data.poll);
      setCurrentQuestionIndex(data.questionIndex);
      setIsPollActive(true);
      setTimeRemaining(data.timeLimit);
      setHasAnswered(false);
      setSelectedAnswer('');
      setShowResults(false);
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
      setShowResults(true);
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
            setShowResults(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isPollActive, timeRemaining]);

  const joinPoll = (name) => {
    if (!name.trim()) {
      alert('Please enter your name');
      return;
    }

    socket.emit('student-join', { studentName: name });
    localStorage.setItem('studentName', name);
    setHasJoined(true);
  };

  const submitAnswer = () => {
    if (!selectedAnswer || !currentPoll) return;

    socket.emit('submit-answer', {
      pollId: currentPoll.id,
      questionIndex: currentQuestionIndex,
      answer: selectedAnswer,
      studentId: socket.id
    });

    setHasAnswered(true);
    setShowResults(true);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleNameSubmit = (e) => {
    e.preventDefault();
    joinPoll(studentName);
  };

  const handleAnswerSelect = (answer) => {
    if (!hasAnswered) {
      setSelectedAnswer(answer);
    }
  };

  if (!hasJoined) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center px-4">
        <div className="max-w-md w-full">
          <div className="card text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Join as Student</h1>
            <p className="text-gray-600 mb-6">
              Enter your name to join the live polling session
            </p>

            <form onSubmit={handleNameSubmit} className="space-y-4">
              <div>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="input-field text-center"
                  placeholder="Enter your name..."
                  autoFocus
                />
              </div>
              <button
                type="submit"
                className="btn-primary w-full"
              >
                Join Poll
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-gray-200">
              <button
                onClick={onBack}
                className="btn-secondary w-full"
              >
                Back to Home
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => {
                  setHasJoined(false);
                  setStudentName('');
                  localStorage.removeItem('studentName');
                  onBack();
                }}
                className="btn-secondary flex items-center space-x-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                <span>Leave</span>
              </button>
              <h1 className="text-2xl font-bold text-gray-900">Student Dashboard</h1>
              <span className="text-sm text-gray-500">Welcome, {studentName}!</span>
              {isPollActive && (
                <div className="flex items-center space-x-2 text-green-600">
                  <div className="w-2 h-2 bg-green-500 rounded-full pulse"></div>
                  <span className="text-sm font-medium">LIVE</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!currentPoll ? (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Waiting for Poll</h2>
            <p className="text-gray-600">The teacher hasn't started a poll yet. Please wait...</p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Poll Title */}
            <div className="card">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{currentPoll.title}</h2>
              <p className="text-gray-600">
                Question {currentQuestionIndex + 1} of {currentPoll.questions.length}
              </p>
            </div>

            {/* Timer */}
            {isPollActive && (
              <div className="card">
                <div className="text-center">
                  <div className="timer text-4xl font-bold text-red-600 mb-2">
                    {formatTime(timeRemaining)}
                  </div>
                  <p className="text-gray-600">Time Remaining</p>
                </div>
              </div>
            )}

            {/* Question and Answer Section */}
            {currentPoll && currentQuestionIndex < currentPoll.questions.length && (
              <div className="card">
                <h3 className="text-xl font-semibold text-gray-900 mb-6">
                  {currentPoll.questions[currentQuestionIndex].question}
                </h3>

                {isPollActive && !hasAnswered ? (
                  <div className="space-y-3">
                    {currentPoll.questions[currentQuestionIndex].options.map((option, index) => (
                      <div
                        key={index}
                        className={`poll-option ${
                          selectedAnswer === option ? 'selected' : ''
                        }`}
                        onClick={() => handleAnswerSelect(option)}
                      >
                        <div className="flex items-center space-x-3">
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                            selectedAnswer === option
                              ? 'border-blue-600 bg-blue-600'
                              : 'border-gray-300'
                          }`}>
                            {selectedAnswer === option && (
                              <div className="w-2 h-2 bg-white rounded-full"></div>
                            )}
                          </div>
                          <span className="font-medium">
                            {String.fromCharCode(65 + index)}. {option}
                          </span>
                        </div>
                      </div>
                    ))}

                    <div className="pt-4">
                      <button
                        onClick={submitAnswer}
                        disabled={!selectedAnswer}
                        className={`w-full py-3 px-6 rounded-lg font-medium transition-colors duration-200 ${
                          selectedAnswer
                            ? 'btn-primary'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                      >
                        Submit Answer
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    {hasAnswered ? (
                      <div className="space-y-4">
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                          <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900">Answer Submitted!</h3>
                        <p className="text-gray-600">
                          You selected: <span className="font-medium">{selectedAnswer}</span>
                        </p>
                        <button
                          onClick={() => setShowResults(!showResults)}
                          className="btn-primary"
                        >
                          {showResults ? 'Hide Results' : 'View Live Results'}
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto">
                          <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900">Time's Up!</h3>
                        <p className="text-gray-600">The question has ended. Please wait for the next question.</p>
                        <button
                          onClick={() => setShowResults(!showResults)}
                          className="btn-primary"
                        >
                          {showResults ? 'Hide Results' : 'View Results'}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Results Section */}
            {showResults && (
              <div className="card">
                <h3 className="text-xl font-semibold text-gray-900 mb-6">Live Results</h3>
                {pollResults && Object.keys(pollResults).length > 0 ? (
                  <div className="space-y-4">
                    {currentPoll.questions[currentQuestionIndex]?.options.map((option, index) => {
                      const count = pollResults[option] || 0;
                      const percentage = totalResponses > 0 ? (count / totalResponses) * 100 : 0;

                      return (
                        <div key={index} className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="font-medium text-gray-900">
                              {String.fromCharCode(65 + index)}. {option}
                              {selectedAnswer === option && (
                                <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                                  Your Answer
                                </span>
                              )}
                            </span>
                            <span className="text-sm text-gray-600">
                              {count} ({percentage.toFixed(1)}%)
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-8">
                            <div
                              className="results-bar h-8 rounded flex items-center justify-center text-white text-sm font-medium"
                              style={{ width: `${percentage}%` }}
                            >
                              {percentage > 15 && count}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    <div className="pt-4 border-t border-gray-200">
                      <div className="flex justify-between items-center text-sm text-gray-600">
                        <span>Total Responses:</span>
                        <span className="font-medium">{totalResponses}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <svg className="w-12 h-12 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    <p>No results available yet</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;
