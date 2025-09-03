import React, { useState, useEffect } from 'react';
import { Play, Pause, Download, Filter, Grid, List, Search, ShoppingCart, Info, Star } from 'lucide-react';
import { useSamples } from '../hooks/useSamples';
import { useAudioProcessor } from '../hooks/useAudioProcessor';

// Available genres and moods for filtering
const genres = ['All', 'Electronic', 'Hip-Hop', 'Jazz', 'Ambient', 'Funk', 'Techno', 'Pop', 'Orchestral'];
const moods = ['All', 'Energetic', 'Chill', 'Dark', 'Smooth', 'Hard', 'Groovy', 'Emotional'];
const licenseTypes = ['All', 'royalty-free', 'creative-commons', 'premium', 'personal'];

function SampleBrowser() {
  const [viewMode, setViewMode] = useState('grid');
  const [playingId, setPlayingId] = useState(null);
  const [selectedSampleId, setSelectedSampleId] = useState(null);
  const [showLicenseInfo, setShowLicenseInfo] = useState(false);
  
  const {
    samples,
    loading,
    error,
    filters,
    applyFilters,
    searchSamples,
    purchaseSample,
    selectSample,
    addSampleToTimeline
  } = useSamples();
  
  const {
    play,
    pause,
    stop,
    isPlaying,
    loadAudio
  } = useAudioProcessor();
  
  // Handle search input
  const handleSearch = (e) => {
    const searchTerm = e.target.value;
    searchSamples(searchTerm);
  };
  
  // Handle filter changes
  const handleFilterChange = (filterName, value) => {
    applyFilters({ [filterName]: value });
  };
  
  // Handle sample playback
  const handlePlay = async (sample) => {
    if (playingId === sample.sampleId) {
      // If already playing this sample, pause it
      pause();
      setPlayingId(null);
    } else {
      // Stop any currently playing sample
      if (playingId) {
        stop();
      }
      
      // Load and play the new sample
      await loadAudio(sample.previewUrl);
      play();
      setPlayingId(sample.sampleId);
    }
  };
  
  // Handle sample selection
  const handleSelectSample = (sample) => {
    selectSample(sample);
    setSelectedSampleId(sample.sampleId);
  };
  
  // Handle adding sample to project
  const handleAddToProject = (sample) => {
    addSampleToTimeline(sample);
  };
  
  // Handle purchasing a sample
  const handlePurchaseSample = async (sample) => {
    if (sample.isOwned) return;
    
    try {
      await purchaseSample(sample.sampleId, sample.licenseType);
      // Show success message or update UI
    } catch (error) {
      // Handle purchase error
      console.error('Purchase failed:', error);
    }
  };
  
  // Stop playback when component unmounts
  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);
  
  // Render license badge
  const renderLicenseBadge = (licenseType) => {
    let bgColor = '';
    let textColor = '';
    
    switch (licenseType) {
      case 'royalty-free':
        bgColor = 'bg-green-500 bg-opacity-20';
        textColor = 'text-green-400';
        break;
      case 'creative-commons':
        bgColor = 'bg-blue-500 bg-opacity-20';
        textColor = 'text-blue-400';
        break;
      case 'premium':
        bgColor = 'bg-purple-500 bg-opacity-20';
        textColor = 'text-purple-400';
        break;
      case 'personal':
        bgColor = 'bg-yellow-500 bg-opacity-20';
        textColor = 'text-yellow-400';
        break;
      default:
        bgColor = 'bg-gray-500 bg-opacity-20';
        textColor = 'text-gray-400';
    }
    
    return (
      <span className={`px-2 py-1 text-xs rounded-full ${bgColor} ${textColor}`}>
        {licenseType}
      </span>
    );
  };
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Sample Library</h1>
        <div className="flex items-center space-x-4">
          <div className="flex bg-dark-surface rounded-lg">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-primary text-white' : 'text-gray-400'}`}
            >
              <Grid className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-primary text-white' : 'text-gray-400'}`}
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 items-center">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search samples..."
            value={filters.searchTerm}
            onChange={handleSearch}
            className="bg-dark-surface border border-dark-border rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-primary"
          />
        </div>

        <select
          value={filters.genre}
          onChange={(e) => handleFilterChange('genre', e.target.value)}
          className="bg-dark-surface border border-dark-border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary"
        >
          {genres.map(genre => (
            <option key={genre} value={genre}>{genre} Genre</option>
          ))}
        </select>

        <select
          value={filters.mood}
          onChange={(e) => handleFilterChange('mood', e.target.value)}
          className="bg-dark-surface border border-dark-border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary"
        >
          {moods.map(mood => (
            <option key={mood} value={mood}>{mood} Mood</option>
          ))}
        </select>
        
        <select
          value={filters.licenseType}
          onChange={(e) => handleFilterChange('licenseType', e.target.value)}
          className="bg-dark-surface border border-dark-border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary"
        >
          {licenseTypes.map(type => (
            <option key={type} value={type}>{type} License</option>
          ))}
        </select>

        <div className="flex items-center text-sm text-gray-400">
          <Filter className="w-4 h-4 mr-1" />
          {samples.length} samples
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center h-64 bg-dark-surface rounded-lg">
          <div className="animate-pulse text-gray-400">Loading samples...</div>
        </div>
      )}
      
      {/* Error State */}
      {error && (
        <div className="flex items-center justify-center h-64 bg-dark-surface rounded-lg">
          <div className="text-red-400">Error: {error}</div>
        </div>
      )}
      
      {/* Empty State */}
      {!loading && !error && samples.length === 0 && (
        <div className="flex flex-col items-center justify-center h-64 bg-dark-surface rounded-lg">
          <div className="text-gray-400 mb-4">No samples found</div>
          <button 
            onClick={() => searchSamples('')}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Clear Filters
          </button>
        </div>
      )}

      {/* Sample Grid/List */}
      {!loading && !error && samples.length > 0 && (
        <div className={viewMode === 'grid' 
          ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
          : 'space-y-3'
        }>
          {samples.map((sample) => (
            <div
              key={sample.sampleId}
              onClick={() => handleSelectSample(sample)}
              className={`gradient-card rounded-lg p-4 hover:border-primary transition-colors ${
                selectedSampleId === sample.sampleId ? 'border-2 border-primary' : ''
              } ${
                viewMode === 'list' ? 'flex items-center space-x-4' : ''
              }`}
            >
              {viewMode === 'grid' ? (
                <>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      {renderLicenseBadge(sample.licenseType)}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowLicenseInfo(sample.sampleId);
                        }}
                        className="p-1 text-gray-400 hover:text-white transition-colors"
                      >
                        <Info className="w-3 h-3" />
                      </button>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePlay(sample);
                      }}
                      className="p-2 bg-primary bg-opacity-20 hover:bg-opacity-40 rounded-lg transition-colors"
                    >
                      {playingId === sample.sampleId ? (
                        <Pause className="w-4 h-4 text-primary" />
                      ) : (
                        <Play className="w-4 h-4 text-primary" />
                      )}
                    </button>
                  </div>

                  <h3 className="font-semibold text-white mb-1">{sample.name}</h3>
                  <p className="text-sm text-gray-400 mb-3">{sample.originalArtist}</p>

                  <div className="grid grid-cols-2 gap-2 text-xs text-gray-400 mb-4">
                    <div>Genre: {sample.genre}</div>
                    <div>BPM: {sample.bpm}</div>
                    <div>Key: {sample.key}</div>
                    <div>Duration: {sample.duration}s</div>
                  </div>

                  {sample.isOwned ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddToProject(sample);
                      }}
                      className="w-full bg-primary hover:bg-blue-600 text-white py-2 rounded-lg text-sm transition-colors"
                    >
                      Add to Project
                    </button>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePurchaseSample(sample);
                      }}
                      className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-lg text-sm transition-colors flex items-center justify-center space-x-2"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <span>Purchase ${sample.price}</span>
                    </button>
                  )}
                </>
              ) : (
                <>
                  <div className="flex-shrink-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePlay(sample);
                      }}
                      className="p-3 bg-primary bg-opacity-20 hover:bg-opacity-40 rounded-lg transition-colors"
                    >
                      {playingId === sample.sampleId ? (
                        <Pause className="w-5 h-5 text-primary" />
                      ) : (
                        <Play className="w-5 h-5 text-primary" />
                      )}
                    </button>
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <h3 className="font-semibold text-white">{sample.name}</h3>
                      {renderLicenseBadge(sample.licenseType)}
                    </div>
                    <p className="text-sm text-gray-400">{sample.originalArtist}</p>
                  </div>

                  <div className="flex items-center space-x-4 text-sm text-gray-400">
                    <span>{sample.genre}</span>
                    <span>{sample.bpm} BPM</span>
                    <span>{sample.duration}s</span>
                  </div>

                  {sample.isOwned ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddToProject(sample);
                      }}
                      className="bg-primary hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm transition-colors"
                    >
                      Add to Project
                    </button>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePurchaseSample(sample);
                      }}
                      className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm transition-colors flex items-center space-x-2"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <span>${sample.price}</span>
                    </button>
                  )}
                </>
              )}
              
              {/* License Info Modal */}
              {showLicenseInfo === sample.sampleId && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                  <div className="bg-dark-surface rounded-lg p-6 max-w-md w-full">
                    <h3 className="text-xl font-bold text-white mb-4">License Information</h3>
                    <div className="mb-4">
                      <p className="text-gray-300 mb-2">
                        <span className="font-semibold">Type:</span> {sample.licenseType}
                      </p>
                      <p className="text-gray-300 mb-2">
                        <span className="font-semibold">Details:</span> {sample.licenseDetails || 'No additional details available.'}
                      </p>
                      <p className="text-gray-300 mb-2">
                        <span className="font-semibold">Original Artist:</span> {sample.originalArtist}
                      </p>
                      {sample.isOwned ? (
                        <div className="flex items-center text-green-400 mt-4">
                          <Star className="w-4 h-4 mr-2" />
                          <span>You own this sample</span>
                        </div>
                      ) : (
                        <p className="text-gray-300 mt-4">
                          <span className="font-semibold">Price:</span> ${sample.price}
                        </p>
                      )}
                    </div>
                    <div className="flex justify-end space-x-3">
                      {!sample.isOwned && (
                        <button
                          onClick={() => {
                            handlePurchaseSample(sample);
                            setShowLicenseInfo(null);
                          }}
                          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
                        >
                          Purchase
                        </button>
                      )}
                      <button
                        onClick={() => setShowLicenseInfo(null)}
                        className="bg-dark-bg hover:bg-dark-border text-white px-4 py-2 rounded-lg text-sm transition-colors"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SampleBrowser;

