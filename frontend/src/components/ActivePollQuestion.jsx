import React, { useState } from 'react';

const ActivePollQuestion = ({ question, options, onSubmit }) => {
  const [selectedAnswer, setSelectedAnswer] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedAnswer) {
      onSubmit(selectedAnswer);
      setSelectedAnswer('');
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Active Poll</h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <h3 className="text-lg font-medium text-gray-700 mb-4">{question}</h3>

          <div className="space-y-3">
            {options.map((option, index) => (
              <label
                key={index}
                className="flex items-center p-3 border border-gray-200 rounded-md hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <input
                  type="radio"
                  name="pollAnswer"
                  value={option}
                  checked={selectedAnswer === option}
                  onChange={(e) => setSelectedAnswer(e.target.value)}
                  className="w-4 h-4 text-blue-600 focus:ring-blue-500 focus:ring-2"
                />
                <span className="ml-3 text-gray-700">{option}</span>
              </label>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={!selectedAnswer}
          className={`w-full py-2 px-4 rounded-md font-medium transition duration-200 ${
            selectedAnswer
              ? 'bg-blue-500 hover:bg-blue-600 text-white'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          Submit Answer
        </button>
      </form>
    </div>
  );
};

export default ActivePollQuestion;
