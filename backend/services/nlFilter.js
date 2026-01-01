import OpenAI from 'openai';

/**
 * Natural Language Filter Interpretation Service
 * Uses GPT to interpret natural language queries and convert to structured filters
 * Implements FR 3.1.3
 */

/**
 * Initialize OpenAI client
 */
let openaiClient = null;

function getOpenAIClient() {
  if (!openaiClient && process.env.OPENAI_API_KEY) {
    openaiClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
  }
  return openaiClient;
}

/**
 * Interpret natural language filter query using GPT
 * Converts NL text to structured JSON filter parameters
 * 
 * @param {string} naturalLanguageQuery - User's natural language filter description
 * @returns {Promise<Object>} Structured filter object
 */
export const interpretNaturalLanguageFilter = async (naturalLanguageQuery) => {
  try {
    const client = getOpenAIClient();
    
    if (!client) {
      throw new Error('OpenAI API key not configured');
    }

    console.log(`\n🤖 === NL FILTER INTERPRETATION ===`);
    console.log(`NL Query: "${naturalLanguageQuery}"`);

    // System prompt that defines the filter structure
    const systemPrompt = `You are a movie filter interpreter. Convert natural language movie filter requests into structured JSON.

Available filter fields:
- genre: array of genres (e.g., ["Action", "Comedy", "Drama", "Thriller", "Horror", "Sci-Fi", "Romance"])
- minYear: number (e.g., 2000)
- maxYear: number (e.g., 2024)
- minRating: number (IMDb rating 0-10, e.g., 7.0)
- maxRating: number (IMDb rating 0-10, e.g., 10.0)
- actor: string (actor name)
- director: string (director name)
- country: string (e.g., "USA", "India", "UK")
- language: string (e.g., "English", "Hindi", "Spanish")
- keywords: array of keywords (e.g., ["superhero", "space", "war"])
- sortBy: string ("rating", "year", "title") - default "rating"
- sortOrder: string ("asc", "desc") - default "desc"

Return ONLY valid JSON without any explanation or markdown formatting.

Examples:
Input: "Show me action movies from 2020 onwards with rating above 7"
Output: {"genre": ["Action"], "minYear": 2020, "minRating": 7.0, "sortBy": "rating", "sortOrder": "desc"}

Input: "Comedy movies with Tom Hanks"
Output: {"genre": ["Comedy"], "actor": "Tom Hanks", "sortBy": "rating", "sortOrder": "desc"}

Input: "Horror films from the 1980s"
Output: {"genre": ["Horror"], "minYear": 1980, "maxYear": 1989, "sortBy": "year", "sortOrder": "desc"}`;

    // Call GPT to interpret the query
    const completion = await client.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: naturalLanguageQuery }
      ],
      temperature: 0.3,
      max_tokens: 500
    });

    const gptResponse = completion.choices[0].message.content.trim();
    console.log(`GPT Response: ${gptResponse}`);

    // Parse the JSON response
    let filterObject;
    try {
      // Remove markdown code blocks if present
      const jsonMatch = gptResponse.match(/```(?:json)?\s*([\s\S]*?)\s*```/) || 
                       [null, gptResponse];
      const jsonString = jsonMatch[1].trim();
      
      filterObject = JSON.parse(jsonString);
    } catch (parseError) {
      console.error('Failed to parse GPT response as JSON:', gptResponse);
      throw new Error('Could not parse natural language query. Please try rephrasing.');
    }

    // Validate and sanitize the filter object
    const validatedFilter = validateAndSanitizeFilter(filterObject);
    
    console.log(`✅ Interpreted Filter:`, JSON.stringify(validatedFilter, null, 2));

    return {
      success: true,
      filter: validatedFilter,
      originalQuery: naturalLanguageQuery,
      interpretation: `Searching for movies with: ${describeFilter(validatedFilter)}`
    };

  } catch (error) {
    console.error('NL Interpretation Error:', error.message);
    throw error;
  }
};

/**
 * Validate and sanitize filter object
 * Ensures all fields are properly typed and within valid ranges
 */
function validateAndSanitizeFilter(filter) {
  const sanitized = {};

  // Genre validation
  if (filter.genre) {
    const validGenres = ['Action', 'Comedy', 'Drama', 'Thriller', 'Horror', 
                        'Sci-Fi', 'Romance', 'Crime', 'Animation', 'Adventure',
                        'Fantasy', 'Mystery', 'Biography', 'Documentary'];
    sanitized.genre = Array.isArray(filter.genre) 
      ? filter.genre.filter(g => validGenres.some(vg => vg.toLowerCase() === g.toLowerCase()))
      : [];
  }

  // Year validation
  const currentYear = new Date().getFullYear();
  if (filter.minYear !== undefined) {
    sanitized.minYear = Math.max(1900, Math.min(currentYear, parseInt(filter.minYear) || 1900));
  }
  if (filter.maxYear !== undefined) {
    sanitized.maxYear = Math.max(1900, Math.min(currentYear, parseInt(filter.maxYear) || currentYear));
  }

  // Rating validation (0-10)
  if (filter.minRating !== undefined) {
    sanitized.minRating = Math.max(0, Math.min(10, parseFloat(filter.minRating) || 0));
  }
  if (filter.maxRating !== undefined) {
    sanitized.maxRating = Math.max(0, Math.min(10, parseFloat(filter.maxRating) || 10));
  }

  // String fields
  if (filter.actor && typeof filter.actor === 'string') {
    sanitized.actor = filter.actor.trim();
  }
  if (filter.director && typeof filter.director === 'string') {
    sanitized.director = filter.director.trim();
  }
  if (filter.country && typeof filter.country === 'string') {
    sanitized.country = filter.country.trim();
  }
  if (filter.language && typeof filter.language === 'string') {
    sanitized.language = filter.language.trim();
  }

  // Keywords
  if (filter.keywords && Array.isArray(filter.keywords)) {
    sanitized.keywords = filter.keywords
      .filter(k => typeof k === 'string')
      .map(k => k.trim())
      .filter(k => k.length > 0);
  }

  // Sort options
  if (filter.sortBy && ['rating', 'year', 'title'].includes(filter.sortBy)) {
    sanitized.sortBy = filter.sortBy;
  } else {
    sanitized.sortBy = 'rating';
  }

  if (filter.sortOrder && ['asc', 'desc'].includes(filter.sortOrder)) {
    sanitized.sortOrder = filter.sortOrder;
  } else {
    sanitized.sortOrder = 'desc';
  }

  return sanitized;
}

/**
 * Generate human-readable description of filter
 */
function describeFilter(filter) {
  const parts = [];

  if (filter.genre && filter.genre.length > 0) {
    parts.push(`${filter.genre.join(', ')} movies`);
  } else {
    parts.push('movies');
  }

  if (filter.minYear && filter.maxYear) {
    parts.push(`from ${filter.minYear}-${filter.maxYear}`);
  } else if (filter.minYear) {
    parts.push(`from ${filter.minYear} onwards`);
  } else if (filter.maxYear) {
    parts.push(`up to ${filter.maxYear}`);
  }

  if (filter.minRating) {
    parts.push(`with rating ≥ ${filter.minRating}`);
  }

  if (filter.actor) {
    parts.push(`starring ${filter.actor}`);
  }

  if (filter.director) {
    parts.push(`directed by ${filter.director}`);
  }

  if (filter.country) {
    parts.push(`from ${filter.country}`);
  }

  if (filter.language) {
    parts.push(`in ${filter.language}`);
  }

  if (filter.keywords && filter.keywords.length > 0) {
    parts.push(`about ${filter.keywords.join(', ')}`);
  }

  return parts.join(' ');
}
