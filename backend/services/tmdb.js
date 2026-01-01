import axios from 'axios';

/**
 * TMDb Service
 * Fetches OTT provider data from The Movie Database API
 * Documentation: https://developers.themoviedb.org/3
 */

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/original';

/**
 * Generate direct OTT platform search links
 * Creates direct search URLs for each streaming platform
 * @param {string} title - Movie title
 * @param {string} providerName - OTT provider name
 * @returns {string} Direct search URL for the platform
 */
const generatePlatformLink = (title, providerName) => {
  const encodedTitle = encodeURIComponent(title);
  
  // Direct search links for popular OTT platforms
  const platformLinks = {
    'Netflix': `https://www.netflix.com/search?q=${encodedTitle}`,
    'Amazon Prime Video': `https://www.primevideo.com/search/ref=atv_nb_sr?phrase=${encodedTitle}`,
    'Disney Plus': `https://www.disneyplus.com/search?q=${encodedTitle}`,
    'Disney+ Hotstar': `https://www.hotstar.com/search?q=${encodedTitle}`,
    'Apple TV Plus': `https://tv.apple.com/search?q=${encodedTitle}`,
    'Apple TV': `https://tv.apple.com/search?q=${encodedTitle}`,
    'Hulu': `https://www.hulu.com/search?q=${encodedTitle}`,
    'HBO Max': `https://play.max.com/search?q=${encodedTitle}`,
    'Zee5': `https://www.zee5.com/search?q=${encodedTitle}`,
    'SonyLIV': `https://www.sonyliv.com/search?q=${encodedTitle}`,
    'Jio Cinema': `https://www.jiocinema.com/search?q=${encodedTitle}`,
    'YouTube': `https://www.youtube.com/results?search_query=${encodedTitle}+full+movie`,
    'Google Play Movies': `https://play.google.com/store/search?q=${encodedTitle}&c=movies`,
    'Microsoft Store': `https://www.microsoft.com/en-us/search?q=${encodedTitle}`,
    'Voot': `https://www.voot.com/search?q=${encodedTitle}`,
    'MX Player': `https://www.mxplayer.in/search?q=${encodedTitle}`,
    'Eros Now': `https://erosnow.com/search?q=${encodedTitle}`,
    'ALTBalaji': `https://www.altbalaji.com/search?q=${encodedTitle}`,
  };

  // Return direct link if available, otherwise generic search
  return platformLinks[providerName] || `https://www.google.com/search?q=watch+${encodedTitle}+on+${encodeURIComponent(providerName)}`;
};

/**
 * Search for a movie on TMDb to get its ID
 * @param {string} title - Movie title
 * @param {string} apiKey - TMDb API key
 * @returns {Promise<number>} TMDb movie ID
 */
const searchMovieId = async (title, apiKey) => {
  try {
    const response = await axios.get(`${TMDB_BASE_URL}/search/movie`, {
      params: {
        api_key: apiKey,
        query: title
      }
    });

    // Return first result's ID
    if (response.data.results && response.data.results.length > 0) {
      return response.data.results[0].id;
    }

    return null;
  } catch (error) {
    console.error('TMDb Search Error:', error.message);
    return null;
  }
};

/**
 * Get OTT providers for a movie
 * @param {string} title - Movie title
 * @param {string} apiKey - TMDb API key
 * @returns {Promise<Array>} List of OTT providers
 */
export const getProviders = async (title, apiKey) => {
  try {
    // First, get the movie ID
    const movieId = await searchMovieId(title, apiKey);

    if (!movieId) {
      return []; // No movie found, return empty providers
    }

    // Get watch providers for the movie
    const response = await axios.get(
      `${TMDB_BASE_URL}/movie/${movieId}/watch/providers`,
      {
        params: {
          api_key: apiKey
        }
      }
    );

    // Try to get India providers first, fall back to US
    const inProviders = response.data.results?.IN;
    const usProviders = response.data.results?.US;
    const regionProviders = inProviders || usProviders;

    if (!regionProviders) {
      return []; // No providers found
    }

    // Combine all provider types (flatrate, rent, buy)
    const allProviders = [];
    
    // Helper function to filter and clean provider names
    const shouldIncludeProvider = (providerName) => {
      // Filter out ad-supported versions and other unwanted providers
      const excludePatterns = [
        'with ads',
        'with advertisements',
        'ad supported',
        '- ads',
      ];
      
      const lowerName = providerName.toLowerCase();
      return !excludePatterns.some(pattern => lowerName.includes(pattern));
    };
    
    // Helper function to normalize provider names
    const normalizeProviderName = (name) => {
      // Remove any trailing suffixes or variations
      return name
        .replace(/\s*-\s*with\s+ads?/gi, '')
        .replace(/\s*\(.*?\)/g, '')
        .trim();
    };
    
    // Streaming providers (Netflix, Prime, Hotstar, etc.)
    if (regionProviders.flatrate) {
      regionProviders.flatrate.forEach(provider => {
        // Skip ad-supported versions
        if (!shouldIncludeProvider(provider.provider_name)) {
          return;
        }
        
        const normalizedName = normalizeProviderName(provider.provider_name);
        
        // Check if we already have this provider (avoid duplicates)
        if (!allProviders.find(p => normalizeProviderName(p.name) === normalizedName)) {
          allProviders.push({
            name: normalizedName,
            logo: `${TMDB_IMAGE_BASE}${provider.logo_path}`,
            type: 'stream',
            link: generatePlatformLink(title, normalizedName) // Direct platform link
          });
        }
      });
    }

    // Rent providers
    if (regionProviders.rent) {
      regionProviders.rent.forEach(provider => {
        // Skip ad-supported versions
        if (!shouldIncludeProvider(provider.provider_name)) {
          return;
        }
        
        const normalizedName = normalizeProviderName(provider.provider_name);
        
        // Avoid duplicates
        if (!allProviders.find(p => normalizeProviderName(p.name) === normalizedName)) {
          allProviders.push({
            name: normalizedName,
            logo: `${TMDB_IMAGE_BASE}${provider.logo_path}`,
            type: 'rent',
            link: generatePlatformLink(title, normalizedName) // Direct platform link
          });
        }
      });
    }

    // Buy providers
    if (regionProviders.buy) {
      regionProviders.buy.forEach(provider => {
        // Skip ad-supported versions
        if (!shouldIncludeProvider(provider.provider_name)) {
          return;
        }
        
        const normalizedName = normalizeProviderName(provider.provider_name);
        
        // Avoid duplicates
        if (!allProviders.find(p => normalizeProviderName(p.name) === normalizedName)) {
          allProviders.push({
            name: normalizedName,
            logo: `${TMDB_IMAGE_BASE}${provider.logo_path}`,
            type: 'buy',
            link: generatePlatformLink(title, normalizedName) // Direct platform link
          });
        }
      });
    }

    return allProviders;

  } catch (error) {
    console.error('TMDb Provider Error:', error.message);
    return []; // Return empty array on error
  }
};
