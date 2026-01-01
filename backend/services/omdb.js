import axios from 'axios';

/**
 * OMDb Service
 * Fetches movie metadata from OMDb API
 * Documentation: http://www.omdbapi.com/
 */

const OMDB_BASE_URL = 'http://www.omdbapi.com/';

/**
 * Search for a movie by title
 * @param {string} title - Movie title to search
 * @param {string} apiKey - OMDb API key
 * @returns {Promise<Object>} Movie metadata
 */
export const searchMovie = async (title, apiKey) => {
  try {
    // Make API request to OMDb
    const response = await axios.get(OMDB_BASE_URL, {
      params: {
        apikey: apiKey,
        t: title, // Search by title
        type: 'movie', // Only search for movies
        plot: 'full' // Get full plot
      }
    });

    // Check if movie was found
    if (response.data.Response === 'False') {
      throw new Error(response.data.Error || 'Movie not found');
    }

    // Return cleaned data
    return {
      title: response.data.Title,
      year: response.data.Year,
      rated: response.data.Rated,
      released: response.data.Released,
      runtime: response.data.Runtime,
      genre: response.data.Genre,
      director: response.data.Director,
      actors: response.data.Actors,
      plot: response.data.Plot,
      poster: response.data.Poster !== 'N/A' ? response.data.Poster : null,
      rating: response.data.imdbRating,
      imdbID: response.data.imdbID,
      imdbVotes: response.data.imdbVotes
    };

  } catch (error) {
    // Handle errors
    if (error.response) {
      throw new Error(`OMDb API Error: ${error.response.status}`);
    } else if (error.message) {
      throw error;
    } else {
      throw new Error('Failed to fetch from OMDb');
    }
  }
};
