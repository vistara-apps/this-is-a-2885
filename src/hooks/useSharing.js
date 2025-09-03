import { useState, useCallback } from 'react';
import { uploadTrack, getTrack } from '../api/audius';
import { useAuth } from '../context/AuthContext';

/**
 * Custom hook for sharing and distributing remixes
 */
export function useSharing() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [shareUrl, setShareUrl] = useState(null);
  const { user } = useAuth();
  
  /**
   * Share a remix to Audius
   * @param {Object} remixData - Remix data
   * @param {File} audioFile - Audio file
   * @param {File} artworkFile - Artwork file
   * @returns {Promise<Object>} - Shared track data
   */
  const shareToAudius = useCallback(async (remixData, audioFile, artworkFile) => {
    try {
      setLoading(true);
      setError(null);
      
      if (!user) {
        throw new Error('You must be logged in to share remixes');
      }
      
      // Prepare track data
      const trackData = {
        title: remixData.title,
        description: remixData.description || `Created with RemixFlow by ${user.username}`,
        tags: remixData.tags || ['remix', 'remixflow'],
        genre: remixData.genre || 'Electronic',
        mood: remixData.mood || 'Energetic'
      };
      
      // Upload to Audius
      const uploadedTrack = await uploadTrack(trackData, audioFile, artworkFile);
      
      // Set share URL
      setShareUrl(uploadedTrack.permalinkUrl);
      
      return uploadedTrack;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);
  
  /**
   * Generate a shareable link for a remix
   * @param {string} remixId - Remix ID
   * @returns {string} - Shareable link
   */
  const generateShareableLink = useCallback((remixId) => {
    const baseUrl = window.location.origin;
    const shareUrl = `${baseUrl}/remix/${remixId}`;
    setShareUrl(shareUrl);
    return shareUrl;
  }, []);
  
  /**
   * Share a remix to social media
   * @param {string} platform - Social media platform
   * @param {Object} remixData - Remix data
   * @returns {Promise<boolean>} - Success status
   */
  const shareToSocialMedia = useCallback(async (platform, remixData) => {
    try {
      setLoading(true);
      setError(null);
      
      // Generate shareable link if not already set
      const link = shareUrl || generateShareableLink(remixData.id);
      
      // Share to selected platform
      switch (platform) {
        case 'twitter':
          const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(`Check out my remix "${remixData.title}" created with RemixFlow! ${link}`)}`;
          window.open(twitterUrl, '_blank');
          break;
        case 'facebook':
          const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`;
          window.open(facebookUrl, '_blank');
          break;
        case 'reddit':
          const redditUrl = `https://www.reddit.com/submit?url=${encodeURIComponent(link)}&title=${encodeURIComponent(`"${remixData.title}" - a remix created with RemixFlow`)}`;
          window.open(redditUrl, '_blank');
          break;
        default:
          throw new Error(`Unsupported platform: ${platform}`);
      }
      
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  }, [shareUrl, generateShareableLink]);
  
  /**
   * Copy a shareable link to clipboard
   * @param {string} remixId - Remix ID
   * @returns {Promise<boolean>} - Success status
   */
  const copyShareableLink = useCallback(async (remixId) => {
    try {
      const link = shareUrl || generateShareableLink(remixId);
      await navigator.clipboard.writeText(link);
      return true;
    } catch (err) {
      setError('Failed to copy link to clipboard');
      return false;
    }
  }, [shareUrl, generateShareableLink]);
  
  return {
    loading,
    error,
    shareUrl,
    shareToAudius,
    generateShareableLink,
    shareToSocialMedia,
    copyShareableLink
  };
}

