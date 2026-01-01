import React from 'react';

/**
 * Providers Component
 * Displays OTT provider logos where the movie is available
 */
const Providers = ({ providers }) => {
  
  // If no providers, show a message
  if (!providers || providers.length === 0) {
    return (
      <div className="w-full max-w-4xl mx-auto mb-8">
        <div className="bg-secondary/60 rounded-2xl p-8 backdrop-blur-md 
                        shadow-2xl border border-gray-800 text-center">
          <svg 
            className="w-16 h-16 mx-auto mb-4 text-gray-500" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" 
            />
          </svg>
          <h3 className="text-xl text-gray-400">
            No streaming providers found
          </h3>
          <p className="text-gray-500 mt-2">
            This movie might not be available on popular streaming platforms right now
          </p>
        </div>
      </div>
    );
  }

  // Group providers by type
  const streamProviders = providers.filter(p => p.type === 'stream');
  const rentProviders = providers.filter(p => p.type === 'rent');
  const buyProviders = providers.filter(p => p.type === 'buy');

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
            <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
          </svg>
          Where to Watch
        </h3>

        {/* Streaming Section */}
        {streamProviders.length > 0 && (
          <div className="mb-6">
            <h4 className="text-green-400 font-semibold mb-3 uppercase text-sm flex items-center gap-2">
              📺 Stream
              <span className="text-xs text-gray-500 font-normal">(Click to watch)</span>
            </h4>
            <div className="flex flex-wrap gap-4">
              {streamProviders.map((provider, index) => (
                <a
                  key={index}
                  href={provider.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative bg-gray-800 rounded-xl p-3 hover:bg-gray-700 
                             transition-all cursor-pointer border-2 border-transparent 
                             hover:border-green-400 hover:scale-110 transform"
                  title={`Watch on ${provider.name}`}
                >
                  <img
                    src={provider.logo}
                    alt={provider.name}
                    className="w-16 h-16 object-contain"
                  />
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 
                                  mb-2 px-3 py-1 bg-black text-white text-xs rounded 
                                  opacity-0 group-hover:opacity-100 transition-opacity 
                                  whitespace-nowrap z-10">
                    {provider.name} - Click to watch
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Rent Section */}
        {rentProviders.length > 0 && (
          <div className="mb-6">
            <h4 className="text-blue-400 font-semibold mb-3 uppercase text-sm flex items-center gap-2">
              💵 Rent
              <span className="text-xs text-gray-500 font-normal">(Click to rent)</span>
            </h4>
            <div className="flex flex-wrap gap-4">
              {rentProviders.map((provider, index) => (
                <a
                  key={index}
                  href={provider.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative bg-gray-800 rounded-xl p-3 hover:bg-gray-700 
                             transition-all cursor-pointer border-2 border-transparent 
                             hover:border-blue-400 hover:scale-110 transform"
                  title={`Rent on ${provider.name}`}
                >
                  <img
                    src={provider.logo}
                    alt={provider.name}
                    className="w-16 h-16 object-contain"
                  />
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 
                                  mb-2 px-3 py-1 bg-black text-white text-xs rounded 
                                  opacity-0 group-hover:opacity-100 transition-opacity 
                                  whitespace-nowrap z-10">
                    {provider.name} - Click to rent
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Buy Section */}
        {buyProviders.length > 0 && (
          <div>
            <h4 className="text-yellow-400 font-semibold mb-3 uppercase text-sm flex items-center gap-2">
              🛒 Buy
              <span className="text-xs text-gray-500 font-normal">(Click to purchase)</span>
            </h4>
            <div className="flex flex-wrap gap-4">
              {buyProviders.map((provider, index) => (
                <a
                  key={index}
                  href={provider.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative bg-gray-800 rounded-xl p-3 hover:bg-gray-700 
                             transition-all cursor-pointer border-2 border-transparent 
                             hover:border-yellow-400 hover:scale-110 transform"
                  title={`Buy on ${provider.name}`}
                >
                  <img
                    src={provider.logo}
                    alt={provider.name}
                    className="w-16 h-16 object-contain"
                  />
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 
                                  mb-2 px-3 py-1 bg-black text-white text-xs rounded 
                                  opacity-0 group-hover:opacity-100 transition-opacity 
                                  whitespace-nowrap z-10">
                    {provider.name} - Click to buy
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Info note */}
        <p className="text-gray-500 text-xs mt-6 text-center">
          💡 Click on any logo to visit the streaming platform • Availability may vary by region
        </p>
      </div>
    </div>
  );
};

export default Providers;
