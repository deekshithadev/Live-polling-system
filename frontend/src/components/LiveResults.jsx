import React from 'react';

const LiveResults = ({ results }) => {
  const totalVotes = Object.values(results).reduce((sum, votes) => sum + votes, 0);

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Live Results</h2>

      {totalVotes === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500">No votes yet. Be the first to vote!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {Object.entries(results).map(([option, votes]) => {
            const percentage = totalVotes > 0 ? (votes / totalVotes) * 100 : 0;

            return (
              <div key={option} className="border border-gray-200 rounded-md p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-gray-700">{option}</span>
                  <span className="text-sm text-gray-500">
                    {votes} vote{votes !== 1 ? 's' : ''} ({percentage.toFixed(1)}%)
                  </span>
                </div>

                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-blue-500 h-3 rounded-full transition-all duration-300"
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
              </div>
            );
          })}

          <div className="mt-6 pt-4 border-t border-gray-200">
            <div className="text-center">
              <span className="text-lg font-semibold text-gray-800">
                Total Votes: {totalVotes}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LiveResults;
