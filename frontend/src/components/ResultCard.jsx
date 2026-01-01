import React from 'react';

/**
 * ResultCard Component
 * Displays movie information including poster, title, plot, rating, etc.
 * Supports both full view and compact grid view
 */
const ResultCard = ({ movie, compact = false }) => {
  
  // If no movie data, don't render
  if (!movie || !movie.title) return null;

  // Compact mode for grid view
  if (compact) {
    return (
      <div className="bg-secondary/60 rounded-xl overflow-hidden backdrop-blur-md 
                      shadow-lg border border-gray-800 hover:border-primary 
                      transition-all h-full flex flex-col">
        {/* Poster */}
        <div className="relative aspect-[2/3] overflow-hidden">
          {movie.poster ? (
            <img
              src={movie.poster}
              alt={movie.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gray-800 flex items-center justify-center">
              <svg className="w-16 h-16 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
              </svg>
            </div>
          )}
          {/* Rating badge overlay */}
          {movie.rating && movie.rating !== 'N/A' && (
            <div className="absolute top-2 right-2 bg-yellow-500 text-black 
                            px-2 py-1 rounded-lg font-bold text-sm flex items-center gap-1">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              {movie.rating}
            </div>
          )}
        </div>
        
        {/* Info */}
        <div className="p-4 flex-1 flex flex-col">
          <h3 className="text-lg font-bold text-white mb-1 line-clamp-2">
            {movie.title}
          </h3>
          <p className="text-gray-400 text-sm mb-2">{movie.year}</p>
          
          {/* Genre tags */}
          {movie.genre && (
            <div className="flex gap-1 flex-wrap mb-2">
              {movie.genre.split(',').slice(0, 2).map((genre, index) => (
                <span 
                  key={index}
                  className="bg-primary/20 text-primary px-2 py-0.5 rounded-full 
                             text-xs border border-primary/30"
                >
                  {genre.trim()}
                </span>
              ))}
            </div>
          )}
          
          {/* Plot preview */}
          {movie.plot && (
            <p className="text-gray-300 text-sm line-clamp-3 flex-1">
              {movie.plot}
            </p>
          )}
        </div>
      </div>
    );
  }

  // Full view mode
  return (
    <div className="w-full max-w-4xl mx-auto mb-8">
      <div className="bg-secondary/60 rounded-2xl overflow-hidden backdrop-blur-md 
                      shadow-2xl border border-gray-800">
        <div className="md:flex">
          
          {/* Movie Poster */}
          <div className="md:w-1/3 flex-shrink-0">
            {movie.poster ? (
              <img
                src={movie.poster}
                alt={movie.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-96 bg-gray-800 flex items-center justify-center">
                <svg 
                  className="w-24 h-24 text-gray-600" 
                  fill="currentColor" 
                  viewBox="0 0 20 20"
                >
                  <path 
                    fillRule="evenodd" 
                    d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" 
                    clipRule="evenodd" 
                  />
                </svg>
              </div>
            )}
          </div>

          {/* Movie Details */}
          <div className="md:w-2/3 p-8">
            
            {/* Title and Year */}
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">
                  {movie.title}
                </h2>
                <div className="flex items-center gap-4 text-gray-300">
                  <span className="text-lg">{movie.year}</span>
                  <span className="text-lg">{movie.runtime}</span>
                </div>
              </div>
              
              {/* Rating Badge */}
              {movie.rating && movie.rating !== 'N/A' && (
                <div className="bg-yellow-500 text-black px-4 py-2 rounded-lg 
                                font-bold text-xl flex items-center gap-2">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  {movie.rating}
                </div>
              )}
            </div>

            {/* Genre */}
            {movie.genre && (
              <div className="mb-4">
                <div className="flex gap-2 flex-wrap">
                  {movie.genre.split(',').map((genre, index) => (
                    <span 
                      key={index}
                      className="bg-primary/20 text-primary px-3 py-1 rounded-full 
                                 text-sm border border-primary/30"
                    >
                      {genre.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Plot */}
            {movie.plot && (
              <div className="mb-4">
                <h3 className="text-gray-400 text-sm uppercase mb-2">Plot</h3>
                <p className="text-gray-200 leading-relaxed">
                  {movie.plot}
                </p>
              </div>
            )}

            {/* Director and Cast */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              {movie.director && (
                <div>
                  <span className="text-gray-400">Director: </span>
                  <span className="text-white">{movie.director}</span>
                </div>
              )}
              {movie.actors && (
                <div>
                  <span className="text-gray-400">Cast: </span>
                  <span className="text-white">{movie.actors}</span>
                </div>
              )}
            </div>

            {/* Cache indicator */}
            {movie.cached && (
              <div className="mt-4 text-xs text-green-400 flex items-center gap-2">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Loaded from cache (faster!)
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultCard;
