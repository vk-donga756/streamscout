import React, { useState } from 'react';
import axios from 'axios';
import SearchBar from './components/SearchBar';
import NLFilterBar from './components/NLFilterBar';
import ResultCard from './components/ResultCard';
import Providers from './components/Providers';
import Recommendations from './components/Recommendations';

/**
 * Main App Component
 * Handles search logic, API calls, and state management
 */
function App() {
  
  // State management
  const [query, setQuery] = useState(''); // Search query
  const [nlQuery, setNlQuery] = useState(''); // Natural language filter query
  const [movie, setMovie] = useState(null); // Movie data (single result for backward compatibility)
  const [movies, setMovies] = useState([]); // Multiple results from new API
  const [loading, setLoading] = useState(false); // Loading state
  const [error, setError] = useState(null); // Error message
  const [searched, setSearched] = useState(false); // Has user searched?
  const [didYouMean, setDidYouMean] = useState(null); // Query correction suggestion
  const [filterMode, setFilterMode] = useState(false); // Is using NL filter?
  const [filterInterpretation, setFilterInterpretation] = useState(null); // AI interpretation

  // Backend API URL (change if backend runs on different port)
  const API_URL = 'http://localhost:3001';

  /**
   * Handle movie search
   * Calls backend /search endpoint (supports both old and new API)
   */
  const handleSearch = async () => {
    try {
      // Reset states
      setLoading(true);
      setError(null);
      setMovie(null);
      setMovies([]);
      setDidYouMean(null);
      setSearched(true);
      setFilterMode(false);
      setFilterInterpretation(null);

      // Call backend API (use 'query' parameter for backward compatibility)
      const response = await axios.get(`${API_URL}/search`, {
        params: { query }
      });

      // Check for errors in response
      if (response.data.error) {
        setError(response.data.message);
      } else {
        // Check if new API format (multiple results)
        if (response.data.results && Array.isArray(response.data.results)) {
          setMovies(response.data.results);
          setDidYouMean(response.data.didYouMean);
          // Set first result as main movie for backward compatibility
          if (response.data.results.length > 0) {
            setMovie(response.data.results[0]);
          }
        } else {
          // Old API format (single movie)
          setMovie(response.data);
          setMovies([response.data]);
        }
      }

    } catch (err) {
      // Handle errors
      if (err.response) {
        setError(err.response.data.message || 'Movie not found');
      } else if (err.request) {
        setError('Cannot connect to server. Make sure backend is running on port 3001');
      } else {
        setError('An error occurred. Please try again.');
      }
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle natural language filter
   * Calls backend /filter endpoint with NL query
   */
  const handleFilter = async () => {
    try {
      // Reset states
      setLoading(true);
      setError(null);
      setMovie(null);
      setMovies([]);
      setDidYouMean(null);
      setSearched(true);
      setFilterMode(true);
      setFilterInterpretation(null);

      // Call backend NL filter API
      const response = await axios.get(`${API_URL}/filter`, {
        params: { nl: nlQuery }
      });

      // Check for errors in response
      if (response.data.error) {
        setError(response.data.message);
      } else {
        // Set filter results
        if (response.data.results && Array.isArray(response.data.results)) {
          setMovies(response.data.results);
          setFilterInterpretation(response.data.interpretation);
          
          // Set first result as main movie
          if (response.data.results.length > 0) {
            setMovie(response.data.results[0]);
          } else {
            setError('No movies found matching your filter criteria. Try different filters.');
          }
        }
      }

    } catch (err) {
      // Handle errors
      if (err.response) {
        setError(err.response.data.message || 'Could not process filter');
      } else if (err.request) {
        setError('Cannot connect to server. Make sure backend is running on port 3001');
      } else {
        setError('An error occurred. Please try again.');
      }
      console.error('Filter error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen text-white py-8 px-4">
      
      {/* Header */}
      <header className="text-center mb-12">
        <h1 className="text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r 
                       from-primary to-red-400 bg-clip-text text-transparent">
          StreamScout
        </h1>
        <p className="text-gray-400 text-lg">
          Find where to watch your favorite movies across all streaming platforms
        </p>
      </header>

      {/* Search Bar */}
      <SearchBar 
        query={query}
        setQuery={setQuery}
        onSearch={handleSearch}
        loading={loading}
      />

      {/* Natural Language Filter Bar */}
      <NLFilterBar
        nlQuery={nlQuery}
        setNlQuery={setNlQuery}
        onFilter={handleFilter}
        loading={loading}
      />

      {/* Loading Animation */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="relative">
            {/* Spinning Film Reel */}
            <svg 
              className="w-20 h-20 text-primary animate-spin" 
              fill="currentColor" 
              viewBox="0 0 20 20"
            >
              <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
            </svg>
          </div>
          <p className="text-gray-400 mt-6 text-lg animate-pulse">
            Searching across platforms...
          </p>
        </div>
      )}

      {/* AI Filter Interpretation */}
      {filterInterpretation && !loading && (
        <div className="max-w-2xl mx-auto mb-6">
          <div className="bg-purple-900/30 border border-purple-500 rounded-xl p-4 
                          backdrop-blur-md text-center">
            <p className="text-purple-300">
              🤖 {filterInterpretation}
            </p>
          </div>
        </div>
      )}

      {/* Did You Mean? Suggestion */}
      {didYouMean && !loading && (
        <div className="max-w-2xl mx-auto mb-6">
          <div className="bg-blue-900/30 border border-blue-500 rounded-xl p-4 
                          backdrop-blur-md text-center">
            <p className="text-blue-300">
              💡 {didYouMean}
            </p>
          </div>
        </div>
      )}

      {/* Results Count */}
      {movies.length > 0 && !loading && !error && (
        <div className="max-w-2xl mx-auto mb-6 text-center">
          <p className="text-gray-400">
            Found <span className={`font-semibold ${filterMode ? "text-purple-400" : "text-primary"}`}>
              {movies.length}
            </span> {movies.length === 1 ? 'result' : 'results'}
            {filterMode ? ' matching your filter' : ` for "${query}"`}
          </p>
        </div>
      )}

      {/* Error Message */}
      {error && !loading && (
        <div className="max-w-2xl mx-auto mb-8">
          <div className="bg-red-900/30 border border-red-500 rounded-xl p-6 
                          backdrop-blur-md text-center">
            <svg 
              className="w-12 h-12 text-red-500 mx-auto mb-3" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" 
              />
            </svg>
            <h3 className="text-xl font-semibold text-red-400 mb-2">
              Oops! Something went wrong
            </h3>
            <p className="text-gray-300">{error}</p>
          </div>
        </div>
      )}

      {/* Movie Results Grid (for multiple results) */}
      {movies.length > 1 && !loading && !error && (
        <div className="max-w-6xl mx-auto mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {movies.map((movieItem) => (
              <div 
                key={movieItem.imdbID}
                onClick={() => setMovie(movieItem)}
                className="cursor-pointer transform transition-all hover:scale-105"
              >
                <ResultCard movie={movieItem} compact={true} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Single Movie Result (detailed view) */}
      {movie && movies.length === 1 && !loading && !error && (
        <div className="space-y-8">
          {/* Movie Card */}
          <ResultCard movie={movie} />
          
          {/* Providers */}
          <Providers providers={movie.providers} />
          
          {/* Recommendations (placeholder) */}
          <Recommendations />
        </div>
      )}

      {/* Welcome Message (when no search performed) */}
      {!searched && !loading && (
        <div className="text-center py-20">
          <svg 
            className="w-32 h-32 mx-auto mb-6 text-gray-600" 
            fill="currentColor" 
            viewBox="0 0 20 20"
          >
            <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
          </svg>
          <h2 className="text-3xl font-semibold text-gray-400 mb-4">
            Start by searching for a movie
          </h2>
          <p className="text-gray-500 mb-8">
            Try searching for "Inception", "The Matrix", or your favorite movie
          </p>
          
          {/* Quick search suggestions */}
          <div className="flex flex-wrap justify-center gap-3">
            {['Inception', 'The Dark Knight', 'Interstellar', 'Avatar'].map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => {
                  setQuery(suggestion);
                  setTimeout(() => handleSearch(), 100);
                }}
                className="bg-secondary/60 hover:bg-secondary text-white px-6 py-2 
                           rounded-full transition-all border border-gray-700 
                           hover:border-primary"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="text-center mt-20 text-gray-500 text-sm">
        <p>
          Powered by{' '}
          <a 
            href="http://www.omdbapi.com/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            OMDb API
          </a>
          {' '}and{' '}
          <a 
            href="https://www.themoviedb.org/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            TMDb API
          </a>
        </p>
        <p className="mt-2">StreamScout MVP • Built with React + Express</p>
      </footer>
    </div>
  );
}

export default App;
