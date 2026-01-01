import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { 
  searchMoviesHandler, 
  filterMoviesHandler, 
  getMovieHandler,
  healthCheckHandler 
} from './routes/search.js';
import { getCacheStats, clearCache } from './cache/cache.js';

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors()); // Enable CORS for frontend
app.use(express.json()); // Parse JSON bodies

/**
 * Routes - Implementing Functional Requirements
 */

// Health check endpoint
app.get('/', healthCheckHandler);

// FR 3.1.1 & 3.1.2: Search API with fuzzy matching and query correction
// GET /search?q=<query>
app.get('/search', searchMoviesHandler);

// FR 3.1.3: Natural Language Filter Interpretation
// GET /filter?nl=<natural-language>
app.get('/filter', filterMoviesHandler);

// Get single movie details by IMDb ID
// GET /movie/:imdbID
app.get('/movie/:imdbID', getMovieHandler);

/**
 * Cache management endpoints
 */

// Get cache statistics (for debugging)
app.get('/cache/stats', (req, res) => {
  const stats = getCacheStats();
  res.json(stats);
});

// Clear all cache
app.post('/cache/clear', (req, res) => {
  clearCache();
  res.json({ 
    message: 'Cache cleared successfully',
    timestamp: new Date().toISOString()
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`
  🎬 StreamScout Backend Server v2.0
  ================================
  Server running on: http://localhost:${PORT}
  Environment: ${process.env.NODE_ENV || 'development'}
  
  Functional Requirements Implemented:
  - FR 3.1.1: Search API (Top 10 results)
  - FR 3.1.2: Fuzzy Matching & Query Correction
  - FR 3.1.3: NL Filter Interpretation
  
  API Endpoints:
  - GET  /search?q=movie_name       (Top 10 with similarity)
  - GET  /filter?nl=<NL query>      (GPT-based filtering)
  - GET  /movie/:imdbID             (Single movie details)
  - GET  /cache/stats               (Cache statistics)
  - POST /cache/clear               (Clear cache)
  ================================
  `);
});

// Export for testing
export default app;
