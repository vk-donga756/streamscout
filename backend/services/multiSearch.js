import Fuse from 'fuse.js';
import axios from 'axios';
import { calculateSimilarity } from './fuzzy.js';

/**
 * Multi-Movie Search Service
 * Returns top 10 matching movies with similarity scores
 * Implements FR 3.1.1 and 3.1.2
 */

/**
 * Search for multiple movies with fuzzy matching and similarity scoring
 * Returns top 10 results with "Did you mean?" suggestions
 * 
 * @param {string} query - User's search query
 * @param {string} apiKey - OMDb API key
 * @returns {Promise<Object>} Top 10 movies with similarity scores and suggestions
 */
export const searchMultipleMovies = async (query, apiKey) => {
  try {
    console.log(`\n🔍 === MULTI-MOVIE SEARCH START ===`);
    console.log(`Query: "${query}"`);

    // Step 1: Direct search on OMDb
    const directResults = await searchOMDb(query, apiKey);
    
    if (!directResults || directResults.length === 0) {
      console.log(`❌ No direct results, trying variations...`);
      
      // Step 2: Only if direct search fails, try variations
      const variations = generateSearchVariations(query);
      console.log(`🎲 Trying ${variations.length} variations`);
      
      let allResults = [];
      for (const variation of variations) {
        const results = await searchOMDb(variation, apiKey);
        if (results && results.length > 0) {
          allResults = allResults.concat(results);
          if (allResults.length >= 20) break;
        }
      }
      
      if (allResults.length === 0) {
        return {
          results: [],
          count: 0,
          query: query,
          correctedQuery: null,
          similarity: 0,
          didYouMean: null
        };
      }
      
      // Remove duplicates
      const uniqueResults = Array.from(
        new Map(allResults.map(item => [item.imdbID, item])).values()
      );
      
      console.log(`📋 Found ${uniqueResults.length} unique movies from variations`);
      
      // Use Fuse.js to rank
      const fuse = new Fuse(uniqueResults, {
        keys: [{ name: 'Title', weight: 1.0 }],
        threshold: 0.6,
        includeScore: true,
        ignoreLocation: true
      });
      
      const fuzzyResults = fuse.search(query);
      const top10 = fuzzyResults.slice(0, 10);
      
      const formattedResults = top10.map(result => ({
        title: result.item.Title,
        year: result.item.Year,
        imdbID: result.item.imdbID,
        poster: result.item.Poster !== 'N/A' ? result.item.Poster : null,
        type: result.item.Type,
        similarity: (1 - result.score).toFixed(2)
      }));
      
      return {
        results: formattedResults,
        count: formattedResults.length,
        query: query,
        correctedQuery: null,
        similarity: 0.7,
        didYouMean: `Try searching for "${formattedResults[0]?.title}" instead?`
      };
    }
    
    // Step 3: Direct results found - just rank them by relevance
    console.log(`✅ Found ${directResults.length} direct results`);
    
    // Use Fuse.js for better ranking
    const fuse = new Fuse(directResults, {
      keys: [
        { name: 'Title', weight: 0.7 },
        { name: 'Year', weight: 0.3 }
      ],
      threshold: 0.4,
      includeScore: true,
      ignoreLocation: true
    });

    const rankedResults = fuse.search(query);
    
    // If Fuse.js returns nothing, just use the direct results
    const resultsToUse = rankedResults.length > 0 ? rankedResults : directResults.map(item => ({ item, score: 0 }));
    
    const top10 = resultsToUse.slice(0, 10);

    const formattedResults = top10.map(result => ({
      title: result.item.Title,
      year: result.item.Year,
      imdbID: result.item.imdbID,
      poster: result.item.Poster !== 'N/A' ? result.item.Poster : null,
      type: result.item.Type,
      similarity: (1 - (result.score || 0)).toFixed(2)
    }));

    console.log(`✅ Returning ${formattedResults.length} results`);

    return {
      results: formattedResults,
      count: formattedResults.length,
      query: query,
      correctedQuery: null,
      similarity: 1.0,
      didYouMean: null
    };

  } catch (error) {
    console.error('Multi-Search Error:', error.message);
    throw error;
  }
};

/**
 * Get detailed information for a specific movie by IMDb ID
 * Used after user selects a movie from top 10 results
 */
export const getMovieDetails = async (imdbID, apiKey) => {
  try {
    const response = await axios.get('http://www.omdbapi.com/', {
      params: {
        apikey: apiKey,
        i: imdbID,
        plot: 'full'
      }
    });

    if (response.data.Response === 'False') {
      throw new Error(response.data.Error || 'Movie not found');
    }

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
      imdbVotes: response.data.imdbVotes,
      metascore: response.data.Metascore,
      awards: response.data.Awards,
      boxOffice: response.data.BoxOffice
    };

  } catch (error) {
    throw error;
  }
};

/**
 * Generate search variations to handle typos
 */
function generateSearchVariations(query) {
  const variations = new Set();
  const lowerQuery = query.toLowerCase().trim();
  
  variations.add(lowerQuery);
  
  if (lowerQuery.length <= 3) {
    return Array.from(variations);
  }

  // Only the most common typo fixes
  // Remove last character
  variations.add(lowerQuery.slice(0, -1));
  
  // Add common suffixes
  ['n', 'tion', 'ion'].forEach(suffix => {
    variations.add(lowerQuery + suffix);
  });

  // Partial match (85% of word)
  if (lowerQuery.length > 5) {
    variations.add(lowerQuery.substring(0, Math.floor(lowerQuery.length * 0.85)));
  }

  return Array.from(variations).slice(0, 5); // Max 5 variations
}

/**
 * Helper function to search OMDb
 */
async function searchOMDb(query, apiKey) {
  try {
    const response = await axios.get('http://www.omdbapi.com/', {
      params: {
        apikey: apiKey,
        s: query,
        type: 'movie'
      }
    });

    if (response.data.Response === 'False') {
      return null;
    }

    return response.data.Search || [];
  } catch (error) {
    return null;
  }
}
