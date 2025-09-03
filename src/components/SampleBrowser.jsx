import React, { useState } from 'react';
import { Play, Pause, Download, Filter, Grid, List, Search } from 'lucide-react';
import { useProject } from '../context/ProjectContext';

const sampleData = [
  {
    id: 1,
    name: 'Deep Bass Loop',
    artist: 'DJ Producer',
    genre: 'Electronic',
    mood: 'Energetic',
    duration: '0:08',
    bpm: 128,
    key: 'C minor',
    license: 'Royalty-Free',
    previewUrl: '/samples/bass-loop.mp3'
  },
  {
    id: 2,
    name: 'Jazz Piano Riff',
    artist: 'Classic Keys',
    genre: 'Jazz',
    mood: 'Smooth',
    duration: '0:12',
    bpm: 90,
    key: 'F major',
    license: 'Creative Commons',
    previewUrl: '/samples/piano-riff.mp3'
  },
  {
    id: 3,
    name: 'Trap Hi-Hats',
    artist: 'Beat Maker',
    genre: 'Hip-Hop',
    mood: 'Hard',
    duration: '0:04',
    bpm: 140,
    key: 'N/A',
    license: 'Royalty-Free',
    previewUrl: '/samples/trap-hats.mp3'
  },
  {
    id: 4,
    name: 'Ambient Pad',
    artist: 'Atmosphere',
    genre: 'Ambient',
    mood: 'Chill',
    duration: '0:16',
    bpm: 70,
    key: 'G major',
    license: 'Royalty-Free',
    previewUrl: '/samples/ambient-pad.mp3'
  },
  {
    id: 5,
    name: 'Funk Guitar',
    artist: 'Groove Master',
    genre: 'Funk',
    mood: 'Groovy',
    duration: '0:10',
    bpm: 110,
    key: 'E minor',
    license: 'Creative Commons',
    previewUrl: '/samples/funk-guitar.mp3'
  },
  {
    id: 6,
    name: 'Techno Kick',
    artist: 'Underground',
    genre: 'Techno',
    mood: 'Dark',
    duration: '0:02',
    bpm: 135,
    key: 'N/A',
    license: 'Royalty-Free',
    previewUrl: '/samples/techno-kick.mp3'
  }
];

const genres = ['All', 'Electronic', 'Hip-Hop', 'Jazz', 'Ambient', 'Funk', 'Techno'];
const moods = ['All', 'Energetic', 'Chill', 'Dark', 'Smooth', 'Hard', 'Groovy'];

function SampleBrowser() {
  const [viewMode, setViewMode] = useState('grid');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [selectedMood, setSelectedMood] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [playingId, setPlayingId] = useState(null);
  const { dispatch } = useProject();

  const filteredSamples = sampleData.filter(sample => {
    const matchesGenre = selectedGenre === 'All' || sample.genre === selectedGenre;
    const matchesMood = selectedMood === 'All' || sample.mood === selectedMood;
    const matchesSearch = sample.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         sample.artist.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesGenre && matchesMood && matchesSearch;
  });

  const handlePlay = (sampleId) => {
    if (playingId === sampleId) {
      setPlayingId(null);
    } else {
      setPlayingId(sampleId);
      // Simulate audio playback
      setTimeout(() => setPlayingId(null), 3000);
    }
  };

  const addToTimeline = (sample) => {
    dispatch({
      type: 'ADD_SAMPLE_TO_TIMELINE',
      payload: {
        id: Date.now(),
        sampleId: sample.id,
        name: sample.name,
        duration: sample.duration,
        startTime: 0,
        sample: sample
      }
    });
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
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-dark-surface border border-dark-border rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-primary"
          />
        </div>

        <select
          value={selectedGenre}
          onChange={(e) => setSelectedGenre(e.target.value)}
          className="bg-dark-surface border border-dark-border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary"
        >
          {genres.map(genre => (
            <option key={genre} value={genre}>{genre} Genre</option>
          ))}
        </select>

        <select
          value={selectedMood}
          onChange={(e) => setSelectedMood(e.target.value)}
          className="bg-dark-surface border border-dark-border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary"
        >
          {moods.map(mood => (
            <option key={mood} value={mood}>{mood} Mood</option>
          ))}
        </select>

        <div className="flex items-center text-sm text-gray-400">
          <Filter className="w-4 h-4 mr-1" />
          {filteredSamples.length} samples
        </div>
      </div>

      {/* Sample Grid/List */}
      <div className={viewMode === 'grid' 
        ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
        : 'space-y-3'
      }>
        {filteredSamples.map((sample) => (
          <div
            key={sample.id}
            className={`gradient-card rounded-lg p-4 hover:border-primary transition-colors ${
              viewMode === 'list' ? 'flex items-center space-x-4' : ''
            }`}
          >
            {viewMode === 'grid' ? (
              <>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      sample.license === 'Royalty-Free' 
                        ? 'bg-green-500 bg-opacity-20 text-green-400'
                        : 'bg-blue-500 bg-opacity-20 text-blue-400'
                    }`}>
                      {sample.license}
                    </span>
                  </div>
                  <button
                    onClick={() => handlePlay(sample.id)}
                    className="p-2 bg-primary bg-opacity-20 hover:bg-opacity-40 rounded-lg transition-colors"
                  >
                    {playingId === sample.id ? (
                      <Pause className="w-4 h-4 text-primary" />
                    ) : (
                      <Play className="w-4 h-4 text-primary" />
                    )}
                  </button>
                </div>

                <h3 className="font-semibold text-white mb-1">{sample.name}</h3>
                <p className="text-sm text-gray-400 mb-3">{sample.artist}</p>

                <div className="grid grid-cols-2 gap-2 text-xs text-gray-400 mb-4">
                  <div>Genre: {sample.genre}</div>
                  <div>BPM: {sample.bpm}</div>
                  <div>Key: {sample.key}</div>
                  <div>Duration: {sample.duration}</div>
                </div>

                <button
                  onClick={() => addToTimeline(sample)}
                  className="w-full bg-primary hover:bg-blue-600 text-white py-2 rounded-lg text-sm transition-colors"
                >
                  Add to Project
                </button>
              </>
            ) : (
              <>
                <div className="flex-shrink-0">
                  <button
                    onClick={() => handlePlay(sample.id)}
                    className="p-3 bg-primary bg-opacity-20 hover:bg-opacity-40 rounded-lg transition-colors"
                  >
                    {playingId === sample.id ? (
                      <Pause className="w-5 h-5 text-primary" />
                    ) : (
                      <Play className="w-5 h-5 text-primary" />
                    )}
                  </button>
                </div>

                <div className="flex-1">
                  <h3 className="font-semibold text-white">{sample.name}</h3>
                  <p className="text-sm text-gray-400">{sample.artist}</p>
                </div>

                <div className="flex items-center space-x-4 text-sm text-gray-400">
                  <span>{sample.genre}</span>
                  <span>{sample.bpm} BPM</span>
                  <span>{sample.duration}</span>
                </div>

                <button
                  onClick={() => addToTimeline(sample)}
                  className="bg-primary hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm transition-colors"
                >
                  Add to Project
                </button>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default SampleBrowser;