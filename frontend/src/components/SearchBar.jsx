import React from 'react';

/**
 * SearchBar Component
 * Displays a search input with movie icon
 * Handles user input and search submission
 */
const SearchBar = ({ query, setQuery, onSearch, loading }) => {
  
  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch();
    }
  };

  // Handle Enter key press
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSubmit(e);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto mb-12">
      <form onSubmit={handleSubmit} className="relative">
        {/* Search Icon */}
        <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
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
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" 
            />
          </svg>
        </div>

        {/* Search Input */}
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Search for a movie... (e.g., Inception, Avengers)"
          disabled={loading}
          className="w-full pl-14 pr-32 py-4 text-lg rounded-full bg-secondary/50 
                     text-white border-2 border-transparent focus:border-primary 
                     focus:outline-none transition-all
                     placeholder-gray-400 disabled:opacity-50"
        />

        {/* Search Button */}
        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="absolute right-2 top-1/2 transform -translate-y-1/2 
                     bg-primary hover:bg-red-700 text-white px-6 py-2 rounded-full 
                     transition-all disabled:opacity-50 disabled:cursor-not-allowed
                     font-semibold"
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {/* Helpful hint */}
      <p className="text-gray-400 text-sm mt-3 text-center">
        🎬 Find where to watch your favorite movies
      </p>
    </div>
  );
};

export default SearchBar;
