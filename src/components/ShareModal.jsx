import React, { useState } from 'react';
import { X, Copy, Check, Twitter, Facebook, Link, Music, Upload, Image } from 'lucide-react';
import { useSharing } from '../hooks/useSharing';

function ShareModal({ isOpen, onClose, remixData }) {
  const [activeTab, setActiveTab] = useState('link');
  const [audioFile, setAudioFile] = useState(null);
  const [artworkFile, setArtworkFile] = useState(null);
  const [title, setTitle] = useState(remixData?.title || '');
  const [description, setDescription] = useState(remixData?.description || '');
  const [tags, setTags] = useState(remixData?.tags?.join(', ') || '');
  const [genre, setGenre] = useState(remixData?.genre || '');
  const [copied, setCopied] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  
  const { loading, error, shareUrl, shareToAudius, generateShareableLink, shareToSocialMedia, copyShareableLink } = useSharing();
  
  if (!isOpen) return null;
  
  // Handle audio file selection
  const handleAudioFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('audio/')) {
      setAudioFile(file);
    }
  };
  
  // Handle artwork file selection
  const handleArtworkFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      setArtworkFile(file);
    }
  };
  
  // Handle share to Audius
  const handleShareToAudius = async (e) => {
    e.preventDefault();
    
    if (!audioFile) {
      alert('Please select an audio file to upload');
      return;
    }
    
    const uploadData = {
      title,
      description,
      tags: tags.split(',').map(tag => tag.trim()),
      genre,
      mood: remixData?.mood || 'Energetic'
    };
    
    const result = await shareToAudius(uploadData, audioFile, artworkFile);
    
    if (result) {
      setUploadSuccess(true);
    }
  };
  
  // Handle copy link
  const handleCopyLink = async () => {
    const success = await copyShareableLink(remixData.id);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };
  
  // Handle share to social media
  const handleShareToSocial = (platform) => {
    shareToSocialMedia(platform, remixData);
  };
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-dark-surface rounded-lg max-w-md w-full">
        <div className="flex items-center justify-between p-4 border-b border-dark-border">
          <h3 className="text-xl font-bold text-white">Share Your Remix</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-4">
          {/* Tabs */}
          <div className="flex space-x-1 bg-dark-bg rounded-lg p-1 mb-6">
            <button
              onClick={() => setActiveTab('link')}
              className={`flex-1 px-4 py-2 rounded-lg flex items-center justify-center space-x-2 transition-colors ${
                activeTab === 'link'
                  ? 'bg-primary text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Link className="w-4 h-4" />
              <span>Share Link</span>
            </button>
            <button
              onClick={() => setActiveTab('social')}
              className={`flex-1 px-4 py-2 rounded-lg flex items-center justify-center space-x-2 transition-colors ${
                activeTab === 'social'
                  ? 'bg-primary text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Twitter className="w-4 h-4" />
              <span>Social</span>
            </button>
            <button
              onClick={() => setActiveTab('audius')}
              className={`flex-1 px-4 py-2 rounded-lg flex items-center justify-center space-x-2 transition-colors ${
                activeTab === 'audius'
                  ? 'bg-primary text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Music className="w-4 h-4" />
              <span>Audius</span>
            </button>
          </div>
          
          {/* Share Link Tab */}
          {activeTab === 'link' && (
            <div>
              <p className="text-gray-300 mb-4">Share your remix with a direct link:</p>
              <div className="flex mb-6">
                <input
                  type="text"
                  value={shareUrl || generateShareableLink(remixData.id)}
                  readOnly
                  className="flex-1 bg-dark-bg border border-dark-border rounded-l-lg px-4 py-2 text-white focus:outline-none"
                />
                <button
                  onClick={handleCopyLink}
                  className="bg-primary hover:bg-blue-600 text-white px-4 py-2 rounded-r-lg transition-colors flex items-center"
                >
                  {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                </button>
              </div>
              <div className="text-center">
                <p className="text-gray-400 text-sm">
                  Anyone with this link can listen to your remix.
                </p>
              </div>
            </div>
          )}
          
          {/* Social Media Tab */}
          {activeTab === 'social' && (
            <div>
              <p className="text-gray-300 mb-4">Share your remix on social media:</p>
              <div className="grid grid-cols-3 gap-4 mb-6">
                <button
                  onClick={() => handleShareToSocial('twitter')}
                  className="flex flex-col items-center justify-center p-4 bg-dark-bg rounded-lg hover:bg-dark-border transition-colors"
                >
                  <Twitter className="w-8 h-8 text-[#1DA1F2] mb-2" />
                  <span className="text-gray-300 text-sm">Twitter</span>
                </button>
                <button
                  onClick={() => handleShareToSocial('facebook')}
                  className="flex flex-col items-center justify-center p-4 bg-dark-bg rounded-lg hover:bg-dark-border transition-colors"
                >
                  <Facebook className="w-8 h-8 text-[#4267B2] mb-2" />
                  <span className="text-gray-300 text-sm">Facebook</span>
                </button>
                <button
                  onClick={handleCopyLink}
                  className="flex flex-col items-center justify-center p-4 bg-dark-bg rounded-lg hover:bg-dark-border transition-colors"
                >
                  {copied ? (
                    <Check className="w-8 h-8 text-green-400 mb-2" />
                  ) : (
                    <Copy className="w-8 h-8 text-gray-400 mb-2" />
                  )}
                  <span className="text-gray-300 text-sm">Copy Link</span>
                </button>
              </div>
              <div className="text-center">
                <p className="text-gray-400 text-sm">
                  Spread the word and get more listeners for your remix!
                </p>
              </div>
            </div>
          )}
          
          {/* Audius Tab */}
          {activeTab === 'audius' && (
            <div>
              {uploadSuccess ? (
                <div className="text-center py-6">
                  <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Check className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">Upload Successful!</h3>
                  <p className="text-gray-300 mb-4">Your remix has been uploaded to Audius.</p>
                  <a
                    href={shareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-primary hover:bg-blue-600 text-white px-6 py-3 rounded-lg inline-flex items-center space-x-2 transition-colors"
                  >
                    <Music className="w-5 h-5" />
                    <span>View on Audius</span>
                  </a>
                </div>
              ) : (
                <form onSubmit={handleShareToAudius}>
                  <p className="text-gray-300 mb-4">Upload your remix to Audius:</p>
                  <div className="space-y-4 mb-6">
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">Title</label>
                      <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">Description</label>
                      <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary h-20 resize-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">Tags (comma separated)</label>
                      <input
                        type="text"
                        value={tags}
                        onChange={(e) => setTags(e.target.value)}
                        className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">Genre</label>
                      <input
                        type="text"
                        value={genre}
                        onChange={(e) => setGenre(e.target.value)}
                        className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">Audio File</label>
                      <div className="flex items-center space-x-3">
                        <label className="flex-1 flex items-center justify-center space-x-2 bg-dark-bg border border-dark-border rounded-lg px-4 py-3 text-gray-300 cursor-pointer hover:border-primary transition-colors">
                          <Upload className="w-5 h-5" />
                          <span>{audioFile ? audioFile.name : 'Select Audio File'}</span>
                          <input
                            type="file"
                            accept="audio/*"
                            onChange={handleAudioFileChange}
                            className="hidden"
                            required
                          />
                        </label>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">Artwork (optional)</label>
                      <div className="flex items-center space-x-3">
                        <label className="flex-1 flex items-center justify-center space-x-2 bg-dark-bg border border-dark-border rounded-lg px-4 py-3 text-gray-300 cursor-pointer hover:border-primary transition-colors">
                          <Image className="w-5 h-5" />
                          <span>{artworkFile ? artworkFile.name : 'Select Artwork'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleArtworkFileChange}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                  
                  {error && (
                    <div className="mb-4 p-3 bg-red-500 bg-opacity-20 border border-red-500 border-opacity-20 rounded-lg text-red-400 text-sm">
                      {error}
                    </div>
                  )}
                  
                  <button
                    type="submit"
                    className="w-full bg-primary hover:bg-blue-600 text-white py-3 rounded-lg flex items-center justify-center space-x-2 transition-colors"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-5 h-5" />
                        <span>Upload to Audius</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ShareModal;

