/**
 * Eleven Music API Service
 * 
 * This service handles interactions with the Eleven Music API for sample discovery
 * and licensing.
 */

import axios from 'axios';

// API configuration
const API_BASE_URL = import.meta.env.VITE_ELEVEN_MUSIC_API_URL || 'https://api.elevenlabs.io/v1/music';
const API_KEY = import.meta.env.VITE_ELEVEN_MUSIC_API_KEY;

// Create axios instance with default config
const elevenMusicApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'xi-api-key': API_KEY
  }
});

/**
 * Get available samples from the API
 * @param {Object} params - Query parameters
 * @returns {Promise<Array>} - Array of sample objects
 */
export async function getSamples(params = {}) {
  try {
    // In development, return mock data if no API key is available
    if (!API_KEY) {
      return getMockSamples(params);
    }
    
    const response = await elevenMusicApi.get('/samples', { params });
    return response.data.samples;
  } catch (error) {
    console.error('Error fetching samples:', error);
    // Fallback to mock data in case of error
    return getMockSamples(params);
  }
}

/**
 * Get a specific sample by ID
 * @param {string} sampleId - The ID of the sample
 * @returns {Promise<Object>} - Sample object
 */
export async function getSampleById(sampleId) {
  try {
    if (!API_KEY) {
      const mockSamples = getMockSamples();
      return mockSamples.find(sample => sample.sampleId === sampleId);
    }
    
    const response = await elevenMusicApi.get(`/samples/${sampleId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching sample ${sampleId}:`, error);
    // Fallback to mock data
    const mockSamples = getMockSamples();
    return mockSamples.find(sample => sample.sampleId === sampleId);
  }
}

/**
 * Search for samples
 * @param {string} query - Search query
 * @param {Object} filters - Additional filters
 * @returns {Promise<Array>} - Array of sample objects
 */
export async function searchSamples(query, filters = {}) {
  try {
    if (!API_KEY) {
      return filterMockSamples(query, filters);
    }
    
    const params = {
      query,
      ...filters
    };
    
    const response = await elevenMusicApi.get('/samples/search', { params });
    return response.data.samples;
  } catch (error) {
    console.error('Error searching samples:', error);
    // Fallback to mock data
    return filterMockSamples(query, filters);
  }
}

/**
 * Generate a new sample using AI
 * @param {Object} params - Generation parameters
 * @returns {Promise<Object>} - Generated sample object
 */
export async function generateSample(params) {
  try {
    if (!API_KEY) {
      // Return a mock generated sample
      return {
        sampleId: `generated-${Date.now()}`,
        name: 'AI Generated Sample',
        originalArtist: 'Eleven Music AI',
        licenseType: 'royalty-free',
        filePath: '/samples/generated-sample.mp3',
        previewUrl: '/samples/generated-sample.mp3',
        duration: 8,
        bpm: params.bpm || 120,
        key: params.key || 'C major',
        genre: params.genre || 'Electronic',
        mood: params.mood || 'Energetic',
        isOwned: true
      };
    }
    
    const response = await elevenMusicApi.post('/generate', params);
    return response.data;
  } catch (error) {
    console.error('Error generating sample:', error);
    throw error;
  }
}

/**
 * Purchase a sample license
 * @param {string} sampleId - The ID of the sample
 * @param {string} licenseType - The type of license to purchase
 * @returns {Promise<Object>} - License information
 */
export async function purchaseSampleLicense(sampleId, licenseType) {
  try {
    if (!API_KEY) {
      // Return mock license data
      return {
        licenseId: `license-${Date.now()}`,
        sampleId,
        licenseType,
        purchaseDate: new Date().toISOString(),
        expirationDate: null,
        isActive: true
      };
    }
    
    const response = await elevenMusicApi.post(`/samples/${sampleId}/purchase`, {
      licenseType
    });
    
    return response.data;
  } catch (error) {
    console.error(`Error purchasing license for sample ${sampleId}:`, error);
    throw error;
  }
}

// Mock data for development and testing
function getMockSamples() {
  return [
    {
      sampleId: '1',
      name: 'Deep Bass Loop',
      originalArtist: 'DJ Producer',
      licenseType: 'royalty-free',
      licenseDetails: 'Free to use in commercial projects',
      filePath: '/samples/bass-loop.mp3',
      previewUrl: '/samples/bass-loop.mp3',
      duration: 8,
      bpm: 128,
      key: 'C minor',
      genre: 'Electronic',
      mood: 'Energetic',
      tags: ['bass', 'loop', 'electronic', 'deep'],
      waveformData: Array(100).fill().map(() => Math.random()),
      isOwned: true
    },
    {
      sampleId: '2',
      name: 'Jazz Piano Riff',
      originalArtist: 'Classic Keys',
      licenseType: 'creative-commons',
      licenseDetails: 'Attribution required',
      filePath: '/samples/piano-riff.mp3',
      previewUrl: '/samples/piano-riff.mp3',
      duration: 12,
      bpm: 90,
      key: 'F major',
      genre: 'Jazz',
      mood: 'Smooth',
      tags: ['piano', 'jazz', 'riff', 'melodic'],
      waveformData: Array(100).fill().map(() => Math.random()),
      isOwned: true
    },
    {
      sampleId: '3',
      name: 'Trap Hi-Hats',
      originalArtist: 'Beat Maker',
      licenseType: 'royalty-free',
      licenseDetails: 'Free to use in commercial projects',
      filePath: '/samples/trap-hats.mp3',
      previewUrl: '/samples/trap-hats.mp3',
      duration: 4,
      bpm: 140,
      key: 'N/A',
      genre: 'Hip-Hop',
      mood: 'Hard',
      tags: ['trap', 'hi-hat', 'percussion', 'hip-hop'],
      waveformData: Array(100).fill().map(() => Math.random()),
      isOwned: true
    },
    {
      sampleId: '4',
      name: 'Ambient Pad',
      originalArtist: 'Atmosphere',
      licenseType: 'royalty-free',
      licenseDetails: 'Free to use in commercial projects',
      filePath: '/samples/ambient-pad.mp3',
      previewUrl: '/samples/ambient-pad.mp3',
      duration: 16,
      bpm: 70,
      key: 'G major',
      genre: 'Ambient',
      mood: 'Chill',
      tags: ['ambient', 'pad', 'atmospheric', 'chill'],
      waveformData: Array(100).fill().map(() => Math.random()),
      isOwned: true
    },
    {
      sampleId: '5',
      name: 'Funk Guitar',
      originalArtist: 'Groove Master',
      licenseType: 'creative-commons',
      licenseDetails: 'Attribution required',
      filePath: '/samples/funk-guitar.mp3',
      previewUrl: '/samples/funk-guitar.mp3',
      duration: 10,
      bpm: 110,
      key: 'E minor',
      genre: 'Funk',
      mood: 'Groovy',
      tags: ['funk', 'guitar', 'riff', 'groovy'],
      waveformData: Array(100).fill().map(() => Math.random()),
      isOwned: true
    },
    {
      sampleId: '6',
      name: 'Techno Kick',
      originalArtist: 'Underground',
      licenseType: 'royalty-free',
      licenseDetails: 'Free to use in commercial projects',
      filePath: '/samples/techno-kick.mp3',
      previewUrl: '/samples/techno-kick.mp3',
      duration: 2,
      bpm: 135,
      key: 'N/A',
      genre: 'Techno',
      mood: 'Dark',
      tags: ['techno', 'kick', 'percussion', 'dark'],
      waveformData: Array(100).fill().map(() => Math.random()),
      isOwned: true
    },
    {
      sampleId: '7',
      name: 'Vocal Chop',
      originalArtist: 'Voice Artist',
      licenseType: 'premium',
      licenseDetails: 'Requires purchase for commercial use',
      filePath: '/samples/vocal-chop.mp3',
      previewUrl: '/samples/vocal-chop.mp3',
      duration: 3,
      bpm: 120,
      key: 'A minor',
      genre: 'Pop',
      mood: 'Energetic',
      tags: ['vocal', 'chop', 'pop', 'hook'],
      waveformData: Array(100).fill().map(() => Math.random()),
      isOwned: false,
      price: 2.99
    },
    {
      sampleId: '8',
      name: 'Orchestral Strings',
      originalArtist: 'Classical Composer',
      licenseType: 'premium',
      licenseDetails: 'Requires purchase for commercial use',
      filePath: '/samples/orchestral-strings.mp3',
      previewUrl: '/samples/orchestral-strings.mp3',
      duration: 20,
      bpm: 80,
      key: 'D major',
      genre: 'Orchestral',
      mood: 'Emotional',
      tags: ['orchestral', 'strings', 'cinematic', 'emotional'],
      waveformData: Array(100).fill().map(() => Math.random()),
      isOwned: false,
      price: 4.99
    }
  ];
}

// Filter mock samples based on search query and filters
function filterMockSamples(query, filters) {
  const mockSamples = getMockSamples();
  
  return mockSamples.filter(sample => {
    // Filter by search query
    if (query && !sample.name.toLowerCase().includes(query.toLowerCase()) &&
        !sample.originalArtist.toLowerCase().includes(query.toLowerCase()) &&
        !sample.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase()))) {
      return false;
    }
    
    // Filter by genre
    if (filters.genre && sample.genre !== filters.genre) {
      return false;
    }
    
    // Filter by mood
    if (filters.mood && sample.mood !== filters.mood) {
      return false;
    }
    
    // Filter by license type
    if (filters.licenseType && sample.licenseType !== filters.licenseType) {
      return false;
    }
    
    // Filter by BPM range
    if (filters.bpmMin && sample.bpm < filters.bpmMin) {
      return false;
    }
    if (filters.bpmMax && sample.bpm > filters.bpmMax) {
      return false;
    }
    
    // Filter by key
    if (filters.key && sample.key !== filters.key) {
      return false;
    }
    
    // Filter by owned status
    if (filters.isOwned !== undefined && sample.isOwned !== filters.isOwned) {
      return false;
    }
    
    return true;
  });
}

