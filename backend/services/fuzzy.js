import Fuse from 'fuse.js';
import axios from 'axios';

/**
 * Fuzzy Search Service
 * Handles typo-tolerant movie search using fuse.js
 * Finds movies even with misspellings, partial matches, etc.
 */

/**
 * Search for movies with fuzzy matching
 * Generates multiple search variations and tries them all
 * 
 * @param {string} query - User's search query (can have typos)
 * @param {string} apiKey - OMDb API key
 * @returns {Promise<Object|null>} Best matching movie or null
 */
export const fuzzySearchMovie = async (query, apiKey) => {
  try {
    console.log(`\n🔍 === FUZZY SEARCH START ===`);
    console.log(`Query: "${query}"`);

    // Generate multiple search variations to handle typos
    const variations = generateSearchVariations(query);
    console.log(` Trying ${variations.length} variations: ${variations.slice(0, 5).join(', ')}...`);

    let allResults = [];
    
    // Try each variation and collect results
    for (const variation of variations) {
      const results = await searchOMDb(variation, apiKey);
      if (results) {
        allResults = allResults.concat(results);
        // If we found good results, don't need to try all variations
        if (allResults.length >= 10) break;
      }
    }

    // Remove duplicates by IMDb ID
    const uniqueResults = Array.from(
      new Map(allResults.map(item => [item.imdbID, item])).values()
    );

    if (uniqueResults.length === 0) {
      console.log(` No results found after trying all variations`);
      return null;
    }

    console.log(`📋 Found ${uniqueResults.length} unique movies`);

    // Now use Fuse.js to find the best match from results
    const fuse = new Fuse(uniqueResults, {
      keys: ['Title'],
      threshold: 0.6,
      distance: 100,
      includeScore: true,
      ignoreLocation: true,
      minMatchCharLength: 2
    });

    const fuzzyResults = fuse.search(query);
    console.log(`🎯 Fuse.js found ${fuzzyResults.length} matches`);

    if (fuzzyResults.length === 0) {
      console.log(`⚠️  Using first result: "${uniqueResults[0].Title}"`);
      return uniqueResults[0];
    }

    const bestMatch = fuzzyResults[0].item;
    const matchScore = fuzzyResults[0].score;

    console.log(`✅ Best match: "${bestMatch.Title}" (score: ${matchScore.toFixed(2)})`);
    return bestMatch;

  } catch (error) {
    console.error('Fuzzy Search Error:', error.message);
    return null;
  }
};

/**
 * Generate search variations to handle common typos
 * Examples: "inceptoin" → ["inceptoin", "inception", "inceptoi", etc.]
 */
function generateSearchVariations(query) {
  const variations = new Set();
  const lowerQuery = query.toLowerCase().trim();
  
  // Original query
  variations.add(lowerQuery);
  
  if (lowerQuery.length <= 3) {
    return Array.from(variations);
  }

  // Remove last 1-2 characters (extra letter typos)
  variations.add(lowerQuery.slice(0, -1));
  if (lowerQuery.length > 5) {
    variations.add(lowerQuery.slice(0, -2));
  }
  
  // Add common suffixes (missing letter typos)
  ['n', 't', 'e', 'r', 's', 'd', 'g', 'ion', 'tion'].forEach(suffix => {
    variations.add(lowerQuery + suffix);
  });
  
  // Remove first character
  variations.add(lowerQuery.slice(1));
  
  // Swap last two characters (transposition typo)
  if (lowerQuery.length > 2) {
    const swapped = lowerQuery.slice(0, -2) + lowerQuery.slice(-1) + lowerQuery.slice(-2, -1);
    variations.add(swapped);
  }

  // Partial matches (75% and 85% of the word)
  if (lowerQuery.length > 5) {
    variations.add(lowerQuery.substring(0, Math.floor(lowerQuery.length * 0.75)));
    variations.add(lowerQuery.substring(0, Math.floor(lowerQuery.length * 0.85)));
  }

  // Return limited variations to avoid too many API calls
  return Array.from(variations).slice(0, 15);
}

/**
 * Helper function to search OMDb
 * Returns array of results or null if no results found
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

    const results = response.data.Search || [];
    if (results.length > 0) {
      console.log(`  ✓ "${query}" → ${results.length} results`);
      return results;
    }

    return null;
  } catch (error) {
    return null;
  }
}

/**
 * Get full movie details using fuzzy-matched IMDb ID
 * After finding the best match, get complete details
 * 
 * @param {string} imdbID - IMDb ID from fuzzy search
 * @param {string} apiKey - OMDb API key
 * @returns {Promise<Object>} Full movie details
 */
export const getMovieDetailsByID = async (imdbID, apiKey) => {
  try {
    const response = await axios.get('http://www.omdbapi.com/', {
      params: {
        apikey: apiKey,
        i: imdbID,  // Search by IMDb ID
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
      imdbVotes: response.data.imdbVotes
    };

  } catch (error) {
    throw error;
  }
};

/**
 * Calculate similarity score between two strings
 * Useful for debugging and understanding match quality
 * 
 * @param {string} str1 - First string
 * @param {string} str2 - Second string
 * @returns {number} Similarity score (0-1, 1 = identical)
 */
export const calculateSimilarity = (str1, str2) => {
  const s1 = str1.toLowerCase().trim();
  const s2 = str2.toLowerCase().trim();

  // Exact match
  if (s1 === s2) return 1.0;

  // Check if one contains the other
  if (s1.includes(s2) || s2.includes(s1)) return 0.8;

  // Simple character overlap calculation
  const maxLength = Math.max(s1.length, s2.length);
  let matches = 0;

  for (let i = 0; i < Math.min(s1.length, s2.length); i++) {
    if (s1[i] === s2[i]) matches++;
  }

  return matches / maxLength;
};
