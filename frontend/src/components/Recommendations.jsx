import React from 'react';

/**
 * Recommendations Component
 * Placeholder for recommended movies (static for MVP)
 * Can be enhanced to show real recommendations later
 */
const Recommendations = () => {
  
  // Dummy recommendation data (placeholder images)
  const dummyMovies = [
    { id: 1, title: 'Movie 1', poster: 'https://via.placeholder.com/200x300/333/e50914?text=Movie+1' },
    { id: 2, title: 'Movie 2', poster: 'https://via.placeholder.com/200x300/333/e50914?text=Movie+2' },
    { id: 3, title: 'Movie 3', poster: 'https://via.placeholder.com/200x300/333/e50914?text=Movie+3' },
    { id: 4, title: 'Movie 4', poster: 'https://via.placeholder.com/200x300/333/e50914?text=Movie+4' },
    { id: 5, title: 'Movie 5', poster: 'https://via.placeholder.com/200x300/333/e50914?text=Movie+5' },
    { id: 6, title: 'Movie 6', poster: 'https://via.placeholder.com/200x300/333/e50914?text=Movie+6' },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto mb-8">
      <div className="bg-secondary/60 rounded-2xl p-8 backdrop-blur-md 
                      shadow-2xl border border-gray-800">
        
        {/* Title */}
        <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
          <svg 
            className="w-7 h-7 text-primary" 
            fill="currentColor" 
            viewBox="0 0 20 20"
          >
            <path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z" />
            <path d="M12 2.252A8.014 8.014 0 0117.748 8H12V2.252z" />
          </svg>
          You Might Also Like
          <span className="text-sm text-gray-400 font-normal ml-2">
            (Coming Soon)
          </span>
        </h3>

        {/* Scrollable movie carousel */}
        <div className="overflow-x-auto pb-4">
          <div className="flex gap-4 min-w-max">
            {dummyMovies.map((movie) => (
              <div
                key={movie.id}
                className="group relative w-40 flex-shrink-0 cursor-pointer 
                           transform transition-all hover:scale-105"
              >
                {/* Movie Poster */}
                <div className="relative rounded-lg overflow-hidden shadow-lg">
                  <img
                    src={movie.poster}
                    alt={movie.title}
                    className="w-full h-60 object-cover"
                  />
                  
                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-black/70 opacity-0 
                                  group-hover:opacity-100 transition-opacity 
                                  flex items-center justify-center">
                    <svg 
                      className="w-12 h-12 text-white" 
                      fill="currentColor" 
                      viewBox="0 0 20 20"
                    >
                      <path 
                        fillRule="evenodd" 
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" 
                        clipRule="evenodd" 
                      />
                    </svg>
                  </div>
                </div>

                {/* Movie Title */}
                <p className="text-white text-sm mt-2 text-center truncate">
                  {movie.title}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Info note */}
        <p className="text-gray-500 text-xs mt-4 text-center">
          🚀 AI-powered recommendations will be added in the next version
        </p>
      </div>
    </div>
  );
};

export default Recommendations;
