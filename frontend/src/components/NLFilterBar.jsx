import React from 'react';

/**
 * NLFilterBar Component
 * Natural Language Filter input for advanced movie filtering
 * Uses GPT to interpret queries like "action movies from 2020 with rating above 7"
 */
const NLFilterBar = ({ nlQuery, setNlQuery, onFilter, loading }) => {
  
  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    if (nlQuery.trim()) {
      onFilter();
    }
  };

  // Handle Enter key press
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSubmit(e);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto mb-8">
      <form onSubmit={handleSubmit} className="relative">
        {/* AI Icon */}
        <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-purple-400">
          <svg 
            className="w-6 h-6" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" 
            />
          </svg>
        </div>

        {/* NL Filter Input */}
        <input
          type="text"
          value={nlQuery}
          onChange={(e) => setNlQuery(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Try: action movies from 2020 with rating above 7"
          disabled={loading}
          className="w-full pl-14 pr-32 py-4 text-lg rounded-full 
                     bg-gradient-to-r from-purple-900/30 to-blue-900/30
                     text-white border-2 border-purple-500/50 
                     focus:border-purple-400 focus:outline-none transition-all
                     placeholder-gray-400 disabled:opacity-50
                     backdrop-blur-sm"
        />

        {/* Filter Button */}
        <button
          type="submit"
          disabled={loading || !nlQuery.trim()}
          className="absolute right-2 top-1/2 transform -translate-y-1/2 
                     bg-gradient-to-r from-purple-600 to-blue-600 
                     hover:from-purple-700 hover:to-blue-700
                     text-white px-6 py-2 rounded-full 
                     transition-all disabled:opacity-50 disabled:cursor-not-allowed
                     font-semibold shadow-lg"
        >
          {loading ? 'Filtering...' : 'Filter'}
        </button>
      </form>

      {/* Helpful examples */}
      <div className="mt-3 flex flex-wrap gap-2 justify-center">
        <span className="text-gray-400 text-sm">Examples:</span>
        {[
          'action movies from 2020',
          'comedy with rating above 7',
          'movies with Tom Hanks'
        ].map((example, idx) => (
          <button
            key={idx}
            onClick={() => setNlQuery(example)}
            className="text-xs text-purple-300 hover:text-purple-200 
                       bg-purple-900/30 hover:bg-purple-900/50 
                       px-3 py-1 rounded-full border border-purple-500/30
                       transition-all"
          >
            "{example}"
          </button>
        ))}
      </div>

      {/* AI Badge */}
      <div className="text-center mt-2">
        <span className="inline-flex items-center gap-2 text-xs text-purple-300 
                         bg-purple-900/20 px-3 py-1 rounded-full border border-purple-500/30">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path d="M13 7H7v6h6V7z" />
            <path fillRule="evenodd" d="M7 2a1 1 0 012 0v1h2V2a1 1 0 112 0v1h2a2 2 0 012 2v2h1a1 1 0 110 2h-1v2h1a1 1 0 110 2h-1v2a2 2 0 01-2 2h-2v1a1 1 0 11-2 0v-1H9v1a1 1 0 11-2 0v-1H5a2 2 0 01-2-2v-2H2a1 1 0 110-2h1V9H2a1 1 0 010-2h1V5a2 2 0 012-2h2V2zM5 5h10v10H5V5z" clipRule="evenodd" />
          </svg>
          Powered by AI (GPT)
        </span>
      </div>
    </div>
  );
};

export default NLFilterBar;
