import { searchMovie } from '../services/omdb.js';
import { getProviders } from '../services/tmdb.js';
import { searchMultipleMovies, getMovieDetails } from '../services/multiSearch.js';
import { interpretNaturalLanguageFilter } from '../services/nlFilter.js';
import { mergeMovieData, createErrorResponse } from '../utils/merge.js';
import { getCachedMovie, setCachedMovie } from '../cache/cache.js';

/**
 * FR 3.1.1: Search API Endpoint
 * Returns top 10 matching movies based on user query
 * GET /search?q=<query>
 */
export const searchMoviesHandler = async (req, res) => {
  try {
    // Get query parameter (support both 'q' and 'query' for backwards compatibility)
    const query = req.query.q || req.query.query;

    // Validate query
    if (!query || query.trim() === '') {
      return res.status(400).json(
        createErrorResponse('Please provide a movie name')
      );
    }

    // Check if API keys are configured
    if (!process.env.OMDB_API_KEY || !process.env.TMDB_API_KEY) {
      return res.status(500).json(
        createErrorResponse('API keys not configured. Please check .env file')
      );
    }

    // Check cache first
    const cacheKey = `multi:${query.toLowerCase()}`;
    const cachedResult = getCachedMovie(cacheKey);
    if (cachedResult) {
      console.log(`✅ Cache HIT for: ${query}`);
      return res.json({ ...cachedResult, cached: true });
    }

    console.log(`🔍 Searching for top 10 movies: ${query}`);

    // FR 3.1.2: Perform fuzzy search with similarity scoring
    const searchResult = await searchMultipleMovies(query, process.env.OMDB_API_KEY);

    if (searchResult.results.length === 0) {
      return res.status(404).json(
        createErrorResponse('No movies found. Try different keywords.')
      );
    }

    // For each movie in top 10, get detailed info and OTT providers
    const detailedResults = [];
    for (const movie of searchResult.results) {
      try {
        // Get full movie details
        const details = await getMovieDetails(movie.imdbID, process.env.OMDB_API_KEY);
        
        // Get streaming providers
        const providers = await getProviders(details.title, process.env.TMDB_API_KEY);
        
        // Merge data
        detailedResults.push({
          title: details.title,
          year: details.year,
          rating: details.rating,
          imdbID: details.imdbID,
          poster: details.poster,
          genre: details.genre,
          director: details.director,
          actors: details.actors,
          plot: details.plot,
          runtime: details.runtime,
          providers: providers || [], // getProviders returns array directly
          similarity: movie.similarity
        });
      } catch (err) {
        console.error(`⚠️  Skipping ${movie.title}: ${err.message}`);
        // Skip movies that fail to fetch details
        continue;
      }
    }

    // Check if we got any results after filtering
    if (detailedResults.length === 0) {
      return res.status(404).json(
        createErrorResponse('Could not fetch movie details. Try a different search.')
      );
    }

    // Prepare response according to FR 3.1.1
    const response = {
      success: true,
      query: searchResult.query,
      count: detailedResults.length,
      results: detailedResults,
      // FR 3.1.2: Include similarity and correction suggestion
      similarity: searchResult.similarity,
      correctedQuery: searchResult.correctedQuery,
      didYouMean: searchResult.didYouMean
    };

    // Cache the results
    setCachedMovie(cacheKey, response);
    console.log(`💾 Cached ${detailedResults.length} results for: ${query}`);

    res.json(response);

  } catch (error) {
    console.error('❌ Search Error:', error.message);
    
    res.status(500).json(
      createErrorResponse(error.message || 'An error occurred while searching')
    );
  }
};

/**
 * FR 3.1.3: Natural Language Filter Interpretation Endpoint
 * Processes natural language filtering queries using GPT
 * GET /filter?nl=<natural-language>
 */
export const filterMoviesHandler = async (req, res) => {
  try {
    // Get natural language query
    const nlQuery = req.query.nl;

    // Validate query
    if (!nlQuery || nlQuery.trim() === '') {
      return res.status(400).json(
        createErrorResponse('Please provide a natural language filter in query parameter "nl"')
      );
    }

    // Check if API keys are configured
    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json(
        createErrorResponse('OpenAI API key not configured. Natural language filtering is unavailable.')
      );
    }

    if (!process.env.OMDB_API_KEY || !process.env.TMDB_API_KEY) {
      return res.status(500).json(
        createErrorResponse('Movie API keys not configured. Please check .env file')
      );
    }

    console.log(`🤖 Processing NL filter: ${nlQuery}`);

    // Interpret natural language using GPT
    const interpretation = await interpretNaturalLanguageFilter(nlQuery);

    if (!interpretation.success) {
      return res.status(400).json(
        createErrorResponse('Could not interpret natural language query. Please try rephrasing.')
      );
    }

    // Extract filter components
    const filter = interpretation.filter;
    
    // Build search query from filter
    let searchQuery = '';
    
    // Priority: genre > actor > director > or just generic search
    if (filter.genre && filter.genre.length > 0) {
      searchQuery = filter.genre[0]; // Search by first genre
    } else if (filter.actor) {
      searchQuery = filter.actor;
    } else if (filter.director) {
      searchQuery = filter.director;
    } else {
      // If no specific criteria, search generic movies
      searchQuery = 'movie';
    }

    console.log(`🔍 Searching with query: ${searchQuery}`);

    // Search for movies using the extracted criteria
    const searchResult = await searchMultipleMovies(searchQuery, process.env.OMDB_API_KEY);

    if (searchResult.results.length === 0) {
      return res.json({
        success: true,
        originalQuery: interpretation.originalQuery,
        interpretation: interpretation.interpretation,
        filter: interpretation.filter,
        count: 0,
        results: [],
        message: 'No movies found matching the filter criteria.'
      });
    }

    // Get detailed info for each movie and apply filters
    const detailedResults = [];
    for (const movie of searchResult.results) {
      try {
        const details = await getMovieDetails(movie.imdbID, process.env.OMDB_API_KEY);
        
        // Apply client-side filtering based on interpreted criteria
        let passesFilter = true;

        // Filter by year
        if (filter.minYear && details.year < filter.minYear) passesFilter = false;
        if (filter.maxYear && details.year > filter.maxYear) passesFilter = false;

        // Filter by rating
        if (filter.minRating && details.rating < filter.minRating) passesFilter = false;
        if (filter.maxRating && details.rating > filter.maxRating) passesFilter = false;

        // Filter by genre (case-insensitive partial match)
        if (filter.genre && filter.genre.length > 0) {
          const movieGenres = details.genre?.toLowerCase() || '';
          const hasGenre = filter.genre.some(g => movieGenres.includes(g.toLowerCase()));
          if (!hasGenre) passesFilter = false;
        }

        // Filter by actor (case-insensitive partial match)
        if (filter.actor) {
          const movieActors = details.actors?.toLowerCase() || '';
          if (!movieActors.includes(filter.actor.toLowerCase())) passesFilter = false;
        }

        // Filter by director (case-insensitive partial match)
        if (filter.director) {
          const movieDirector = details.director?.toLowerCase() || '';
          if (!movieDirector.includes(filter.director.toLowerCase())) passesFilter = false;
        }

        // If movie passes all filters, add it to results
        if (passesFilter) {
          const providers = await getProviders(details.title, process.env.TMDB_API_KEY);
          
          detailedResults.push({
            title: details.title,
            year: details.year,
            rating: details.rating,
            imdbID: details.imdbID,
            poster: details.poster,
            genre: details.genre,
            director: details.director,
            actors: details.actors,
            plot: details.plot,
            runtime: details.runtime,
            providers: providers || []
          });
        }

        // Limit to 10 results
        if (detailedResults.length >= 10) break;

      } catch (err) {
        console.error(`⚠️  Skipping ${movie.title}: ${err.message}`);
        continue;
      }
    }

    // Sort results if specified
    if (filter.sortBy === 'rating') {
      detailedResults.sort((a, b) => {
        return filter.sortOrder === 'asc' ? a.rating - b.rating : b.rating - a.rating;
      });
    } else if (filter.sortBy === 'year') {
      detailedResults.sort((a, b) => {
        return filter.sortOrder === 'asc' ? a.year - b.year : b.year - a.year;
      });
    }

    const response = {
      success: true,
      originalQuery: interpretation.originalQuery,
      interpretation: interpretation.interpretation,
      filter: interpretation.filter,
      count: detailedResults.length,
      results: detailedResults
    };

    res.json(response);

  } catch (error) {
    console.error('❌ Filter Error:', error.message);
    
    res.status(500).json(
      createErrorResponse(error.message || 'An error occurred while processing filter')
    );
  }
};

/**
 * Get single movie details (for backwards compatibility)
 * GET /movie/:imdbID
 */
export const getMovieHandler = async (req, res) => {
  try {
    const { imdbID } = req.params;

    if (!imdbID) {
      return res.status(400).json(
        createErrorResponse('Please provide a movie IMDb ID')
      );
    }

    // Check cache
    const cacheKey = `movie:${imdbID}`;
    const cachedResult = getCachedMovie(cacheKey);
    if (cachedResult) {
      console.log(`✅ Cache HIT for movie: ${imdbID}`);
      return res.json({ ...cachedResult, cached: true });
    }

    // Get movie details
    const details = await getMovieDetails(imdbID, process.env.OMDB_API_KEY);
    
    // Get providers
    const providers = await getProviders(details.title, process.env.TMDB_API_KEY);
    
    // Merge data
    const mergedData = mergeMovieData(details, providers, false);

    // Cache result
    setCachedMovie(cacheKey, mergedData);

    res.json(mergedData);

  } catch (error) {
    console.error('❌ Get Movie Error:', error.message);
    
    res.status(error.message.includes('not found') ? 404 : 500).json(
      createErrorResponse(error.message || 'An error occurred while fetching movie')
    );
  }
};

/**
 * Health Check Handler
 * GET /
 */
export const healthCheckHandler = (req, res) => {
  res.json({
    message: 'StreamScout API v2.0 is running! 🎬',
    version: '2.0.0',
    functionalRequirements: {
      'FR 3.1.1': 'Search API Endpoint - GET /search?q=<query>',
      'FR 3.1.2': 'Fuzzy Matching & Query Correction - Automatic with similarity scores',
      'FR 3.1.3': 'NL Filter Interpretation - GET /filter?nl=<natural-language>'
    },
    endpoints: {
      search: '/search?q=movie_name (returns top 10 with similarity scores)',
      filter: '/filter?nl=natural_language_query (GPT-based filter interpretation)',
      movie: '/movie/:imdbID (get single movie details)',
      cacheStats: '/cache/stats',
      cacheClear: '/cache/clear (POST)'
    }
  });
};

/**
 * Legacy search handler for backwards compatibility
 */
export const searchMovieHandler = searchMoviesHandler;
