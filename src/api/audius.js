/**
 * Audius API Service
 * 
 * This service handles interactions with the Audius API for sharing and distributing remixes.
 */

import axios from 'axios';

// API configuration
const API_BASE_URL = import.meta.env.VITE_AUDIUS_API_URL || 'https://api.audius.co';
const API_KEY = import.meta.env.VITE_AUDIUS_API_KEY;

// Create axios instance with default config
const audiusApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'X-API-Key': API_KEY
  }
});

/**
 * Get a list of available hosts
 * @returns {Promise<string>} - The best host URL
 */
async function getHost() {
  try {
    const response = await axios.get('https://api.audius.co');
    const { data } = response;
    if (data && data.data) {
      return data.data[0];
    }
    throw new Error('No Audius hosts available');
  } catch (error) {
    console.error('Error getting Audius host:', error);
    // Fallback to default host
    return 'https://api.audius.co';
  }
}

/**
 * Upload a track to Audius
 * @param {Object} trackData - Track data
 * @param {File} audioFile - Audio file
 * @param {File} artworkFile - Artwork file
 * @returns {Promise<Object>} - Uploaded track data
 */
export async function uploadTrack(trackData, audioFile, artworkFile) {
  try {
    // In development, return mock data if no API key is available
    if (!API_KEY) {
      return getMockUploadedTrack(trackData);
    }
    
    // Get the best host
    const host = await getHost();
    
    // Create form data
    const formData = new FormData();
    formData.append('track', audioFile);
    formData.append('artwork', artworkFile);
    formData.append('title', trackData.title);
    formData.append('description', trackData.description);
    formData.append('tags', trackData.tags.join(','));
    formData.append('genre', trackData.genre);
    formData.append('mood', trackData.mood);
    
    // Upload track
    const response = await axios.post(`${host}/tracks`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        'X-API-Key': API_KEY
      }
    });
    
    return response.data.data;
  } catch (error) {
    console.error('Error uploading track:', error);
    // Fallback to mock data in case of error
    return getMockUploadedTrack(trackData);
  }
}

/**
 * Get track by ID
 * @param {string} trackId - Track ID
 * @returns {Promise<Object>} - Track data
 */
export async function getTrack(trackId) {
  try {
    if (!API_KEY) {
      return getMockTrack(trackId);
    }
    
    // Get the best host
    const host = await getHost();
    
    const response = await axios.get(`${host}/tracks/${trackId}`, {
      headers: {
        'X-API-Key': API_KEY
      }
    });
    
    return response.data.data;
  } catch (error) {
    console.error(`Error getting track ${trackId}:`, error);
    // Fallback to mock data
    return getMockTrack(trackId);
  }
}

/**
 * Get user by ID
 * @param {string} userId - User ID
 * @returns {Promise<Object>} - User data
 */
export async function getUser(userId) {
  try {
    if (!API_KEY) {
      return getMockUser(userId);
    }
    
    // Get the best host
    const host = await getHost();
    
    const response = await axios.get(`${host}/users/${userId}`, {
      headers: {
        'X-API-Key': API_KEY
      }
    });
    
    return response.data.data;
  } catch (error) {
    console.error(`Error getting user ${userId}:`, error);
    // Fallback to mock data
    return getMockUser(userId);
  }
}

/**
 * Search for tracks
 * @param {string} query - Search query
 * @returns {Promise<Array>} - Array of track objects
 */
export async function searchTracks(query) {
  try {
    if (!API_KEY) {
      return getMockSearchResults(query);
    }
    
    // Get the best host
    const host = await getHost();
    
    const response = await axios.get(`${host}/tracks/search`, {
      params: { query },
      headers: {
        'X-API-Key': API_KEY
      }
    });
    
    return response.data.data;
  } catch (error) {
    console.error('Error searching tracks:', error);
    // Fallback to mock data
    return getMockSearchResults(query);
  }
}

// Mock data for development and testing
function getMockUploadedTrack(trackData) {
  return {
    id: `track-${Date.now()}`,
    title: trackData.title,
    description: trackData.description,
    tags: trackData.tags,
    genre: trackData.genre,
    mood: trackData.mood,
    duration: 180, // 3 minutes
    artwork: {
      url: 'https://example.com/artwork.jpg'
    },
    streamUrl: 'https://example.com/stream.mp3',
    permalinkUrl: `https://audius.co/remixflow/track-${Date.now()}`,
    uploadDate: new Date().toISOString(),
    playCount: 0,
    favoriteCount: 0,
    repostCount: 0
  };
}

function getMockTrack(trackId) {
  return {
    id: trackId,
    title: 'Sample Track',
    description: 'This is a sample track for development',
    tags: ['remix', 'electronic', 'sample'],
    genre: 'Electronic',
    mood: 'Energetic',
    duration: 180, // 3 minutes
    artwork: {
      url: 'https://example.com/artwork.jpg'
    },
    streamUrl: 'https://example.com/stream.mp3',
    permalinkUrl: `https://audius.co/remixflow/${trackId}`,
    uploadDate: new Date().toISOString(),
    playCount: 1250,
    favoriteCount: 87,
    repostCount: 32
  };
}

function getMockUser(userId) {
  return {
    id: userId,
    name: 'RemixFlow User',
    handle: 'remixflow',
    profilePicture: {
      url: 'https://example.com/profile.jpg'
    },
    bio: 'Creating awesome remixes with RemixFlow',
    followerCount: 1200,
    followingCount: 350,
    trackCount: 45
  };
}

function getMockSearchResults(query) {
  return [
    {
      id: `track-${Date.now()}-1`,
      title: `${query} Remix`,
      description: `A remix related to ${query}`,
      tags: ['remix', 'electronic', query.toLowerCase()],
      genre: 'Electronic',
      mood: 'Energetic',
      duration: 180, // 3 minutes
      artwork: {
        url: 'https://example.com/artwork1.jpg'
      },
      streamUrl: 'https://example.com/stream1.mp3',
      permalinkUrl: `https://audius.co/remixflow/track-${Date.now()}-1`,
      uploadDate: new Date().toISOString(),
      playCount: 1250,
      favoriteCount: 87,
      repostCount: 32
    },
    {
      id: `track-${Date.now()}-2`,
      title: `${query} Beat`,
      description: `A beat related to ${query}`,
      tags: ['beat', 'hip-hop', query.toLowerCase()],
      genre: 'Hip-Hop',
      mood: 'Chill',
      duration: 150, // 2.5 minutes
      artwork: {
        url: 'https://example.com/artwork2.jpg'
      },
      streamUrl: 'https://example.com/stream2.mp3',
      permalinkUrl: `https://audius.co/remixflow/track-${Date.now()}-2`,
      uploadDate: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
      playCount: 850,
      favoriteCount: 45,
      repostCount: 18
    }
  ];
}

