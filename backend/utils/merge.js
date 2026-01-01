/**
 * Merge Utility
 * Combines data from OMDb and TMDb into a single clean response
 */

/**
 * Merge OMDb metadata with TMDb providers
 * @param {Object} omdbData - Data from OMDb API
 * @param {Array} tmdbProviders - Provider data from TMDb API
 * @param {boolean} cached - Whether this result came from cache
 * @returns {Object} Merged movie data
 */
export const mergeMovieData = (omdbData, tmdbProviders, cached = false) => {
  return {
    // Basic movie info
    title: omdbData.title,
    poster: omdbData.poster,
    year: omdbData.year,
    rating: omdbData.rating,
    genre: omdbData.genre,
    plot: omdbData.plot,
    
    // Additional metadata
    director: omdbData.director,
    actors: omdbData.actors,
    runtime: omdbData.runtime,
    released: omdbData.released,
    imdbVotes: omdbData.imdbVotes,
    
    // OTT Providers from TMDb
    providers: tmdbProviders,
    
    // Cache indicator
    cached: cached
  };
};

/**
 * Create an error response
 * @param {string} message - Error message
 * @returns {Object} Error response object
 */
export const createErrorResponse = (message) => {
  return {
    error: true,
    message: message,
    title: null,
    poster: null,
    year: null,
    rating: null,
    genre: null,
    plot: null,
    providers: [],
    cached: false
  };
};
