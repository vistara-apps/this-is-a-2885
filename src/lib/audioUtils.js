/**
 * Audio Utilities for RemixFlow
 * 
 * This file contains utility functions for audio processing and waveform visualization.
 */

/**
 * Decode an audio file and return an AudioBuffer
 * @param {ArrayBuffer} audioData - The audio file data
 * @returns {Promise<AudioBuffer>} - The decoded audio buffer
 */
export async function decodeAudioData(audioData) {
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  return new Promise((resolve, reject) => {
    audioContext.decodeAudioData(audioData, buffer => {
      resolve(buffer);
    }, error => {
      reject(error);
    });
  });
}

/**
 * Generate waveform data from an AudioBuffer
 * @param {AudioBuffer} audioBuffer - The audio buffer
 * @param {number} numPoints - The number of data points to generate
 * @returns {number[]} - Array of normalized amplitude values (0-1)
 */
export function generateWaveformData(audioBuffer, numPoints = 1000) {
  const channelData = audioBuffer.getChannelData(0); // Use the first channel
  const blockSize = Math.floor(channelData.length / numPoints);
  const waveformData = [];

  for (let i = 0; i < numPoints; i++) {
    const blockStart = i * blockSize;
    let blockSum = 0;
    
    // Find the peak amplitude in this block
    for (let j = 0; j < blockSize; j++) {
      const amplitude = Math.abs(channelData[blockStart + j]);
      blockSum = Math.max(blockSum, amplitude);
    }
    
    waveformData.push(blockSum);
  }

  // Normalize the data to 0-1 range
  const maxValue = Math.max(...waveformData);
  return waveformData.map(value => value / maxValue);
}

/**
 * Create an audio player for a sample
 * @param {string} url - The URL of the audio file
 * @param {Object} options - Playback options
 * @returns {Object} - Audio player controls
 */
export function createAudioPlayer(url, options = {}) {
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  let source = null;
  let buffer = null;
  let startTime = 0;
  let pauseTime = 0;
  let isPlaying = false;
  let gainNode = null;
  
  // Create gain node for volume control
  gainNode = audioContext.createGain();
  gainNode.connect(audioContext.destination);
  
  // Set initial volume
  if (options.volume !== undefined) {
    gainNode.gain.value = options.volume;
  }
  
  // Load the audio file
  const loadAudio = async () => {
    try {
      const response = await fetch(url);
      const arrayBuffer = await response.arrayBuffer();
      buffer = await audioContext.decodeAudioData(arrayBuffer);
      return buffer;
    } catch (error) {
      console.error('Error loading audio:', error);
      throw error;
    }
  };
  
  // Play the audio
  const play = (offset = 0) => {
    if (!buffer) return;
    
    // Stop any currently playing source
    if (source) {
      source.stop();
    }
    
    // Create a new source
    source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(gainNode);
    
    // Set loop if specified
    if (options.loop) {
      source.loop = true;
      if (options.loopStart !== undefined && options.loopEnd !== undefined) {
        source.loopStart = options.loopStart;
        source.loopEnd = options.loopEnd;
      }
    }
    
    // Start playback
    startTime = audioContext.currentTime;
    pauseTime = offset;
    source.start(0, offset);
    isPlaying = true;
    
    return source;
  };
  
  // Pause the audio
  const pause = () => {
    if (!source || !isPlaying) return;
    
    source.stop();
    pauseTime += audioContext.currentTime - startTime;
    isPlaying = false;
  };
  
  // Stop the audio
  const stop = () => {
    if (!source) return;
    
    source.stop();
    pauseTime = 0;
    isPlaying = false;
  };
  
  // Set volume
  const setVolume = (volume) => {
    if (gainNode) {
      gainNode.gain.value = volume;
    }
  };
  
  // Get current time
  const getCurrentTime = () => {
    if (!isPlaying) return pauseTime;
    return pauseTime + (audioContext.currentTime - startTime);
  };
  
  // Seek to a specific time
  const seek = (time) => {
    if (isPlaying) {
      pause();
      play(time);
    } else {
      pauseTime = time;
    }
  };
  
  return {
    loadAudio,
    play,
    pause,
    stop,
    setVolume,
    getCurrentTime,
    seek,
    get isPlaying() { return isPlaying; },
    get duration() { return buffer ? buffer.duration : 0; }
  };
}

/**
 * Apply audio effects to a buffer
 * @param {AudioBuffer} buffer - The audio buffer
 * @param {Object} effects - The effects to apply
 * @returns {AudioBuffer} - The processed audio buffer
 */
export async function applyAudioEffects(buffer, effects) {
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const offlineContext = new OfflineAudioContext(
    buffer.numberOfChannels,
    buffer.length,
    buffer.sampleRate
  );
  
  // Create source
  const source = offlineContext.createBufferSource();
  source.buffer = buffer;
  
  // Create effect chain
  let currentNode = source;
  
  // Apply gain
  if (effects.gain !== undefined) {
    const gainNode = offlineContext.createGain();
    gainNode.gain.value = effects.gain;
    currentNode.connect(gainNode);
    currentNode = gainNode;
  }
  
  // Apply fade in
  if (effects.fadeIn) {
    const fadeInDuration = effects.fadeIn;
    const gainNode = offlineContext.createGain();
    gainNode.gain.setValueAtTime(0, 0);
    gainNode.gain.linearRampToValueAtTime(1, fadeInDuration);
    currentNode.connect(gainNode);
    currentNode = gainNode;
  }
  
  // Apply fade out
  if (effects.fadeOut) {
    const fadeOutDuration = effects.fadeOut;
    const fadeOutStart = buffer.duration - fadeOutDuration;
    const gainNode = offlineContext.createGain();
    gainNode.gain.setValueAtTime(1, fadeOutStart);
    gainNode.gain.linearRampToValueAtTime(0, buffer.duration);
    currentNode.connect(gainNode);
    currentNode = gainNode;
  }
  
  // Connect to destination
  currentNode.connect(offlineContext.destination);
  
  // Start rendering
  source.start();
  
  // Render and return the processed buffer
  return await offlineContext.startRendering();
}

/**
 * Chop an audio buffer into segments
 * @param {AudioBuffer} buffer - The audio buffer
 * @param {number[]} chopPoints - Array of time points to chop at (in seconds)
 * @returns {AudioBuffer[]} - Array of chopped audio buffers
 */
export function chopAudioBuffer(buffer, chopPoints) {
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const segments = [];
  
  // Add start and end points
  const allPoints = [0, ...chopPoints, buffer.duration];
  
  // Create segments
  for (let i = 0; i < allPoints.length - 1; i++) {
    const startTime = allPoints[i];
    const endTime = allPoints[i + 1];
    const duration = endTime - startTime;
    
    // Skip very short segments
    if (duration < 0.01) continue;
    
    // Create a new buffer for this segment
    const segmentBuffer = audioContext.createBuffer(
      buffer.numberOfChannels,
      Math.floor(duration * buffer.sampleRate),
      buffer.sampleRate
    );
    
    // Copy data from the original buffer
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      const segmentData = segmentBuffer.getChannelData(channel);
      
      const startSample = Math.floor(startTime * buffer.sampleRate);
      const endSample = Math.floor(endTime * buffer.sampleRate);
      
      for (let j = 0; j < segmentData.length; j++) {
        segmentData[j] = channelData[startSample + j];
      }
    }
    
    segments.push(segmentBuffer);
  }
  
  return segments;
}

/**
 * Loop an audio buffer
 * @param {AudioBuffer} buffer - The audio buffer
 * @param {number} loopStart - Loop start time in seconds
 * @param {number} loopEnd - Loop end time in seconds
 * @param {number} duration - Desired duration in seconds
 * @returns {AudioBuffer} - The looped audio buffer
 */
export function loopAudioBuffer(buffer, loopStart, loopEnd, duration) {
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  
  // Calculate loop parameters
  const loopStartSample = Math.floor(loopStart * buffer.sampleRate);
  const loopEndSample = Math.floor(loopEnd * buffer.sampleRate);
  const loopLength = loopEndSample - loopStartSample;
  
  // Calculate output buffer size
  const outputLength = Math.floor(duration * buffer.sampleRate);
  
  // Create output buffer
  const outputBuffer = audioContext.createBuffer(
    buffer.numberOfChannels,
    outputLength,
    buffer.sampleRate
  );
  
  // Fill output buffer
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const inputData = buffer.getChannelData(channel);
    const outputData = outputBuffer.getChannelData(channel);
    
    // Copy pre-loop content
    for (let i = 0; i < loopStartSample && i < outputLength; i++) {
      outputData[i] = inputData[i];
    }
    
    // Fill with looped content
    for (let i = loopStartSample; i < outputLength; i++) {
      const loopPosition = (i - loopStartSample) % loopLength;
      outputData[i] = inputData[loopStartSample + loopPosition];
    }
  }
  
  return outputBuffer;
}

/**
 * Export audio buffer to a file
 * @param {AudioBuffer} buffer - The audio buffer to export
 * @param {string} format - The export format ('mp3', 'wav', 'ogg')
 * @param {Object} options - Export options
 * @returns {Promise<Blob>} - The exported audio file
 */
export async function exportAudioBuffer(buffer, format = 'wav', options = {}) {
  // For WAV export
  if (format === 'wav') {
    return exportBufferToWav(buffer, options);
  }
  
  // For other formats, we would need additional libraries
  // This is a placeholder for future implementation
  throw new Error(`Export format ${format} not yet implemented`);
}

/**
 * Export audio buffer to WAV format
 * @param {AudioBuffer} buffer - The audio buffer
 * @param {Object} options - Export options
 * @returns {Blob} - The WAV file as a Blob
 */
function exportBufferToWav(buffer, options = {}) {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const format = 1; // PCM
  const bitDepth = options.bitDepth || 16;
  
  // Create the buffer
  const dataLength = buffer.length * numChannels * (bitDepth / 8);
  const bufferLength = 44 + dataLength;
  const arrayBuffer = new ArrayBuffer(bufferLength);
  const view = new DataView(arrayBuffer);
  
  // RIFF chunk descriptor
  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true);
  writeString(view, 8, 'WAVE');
  
  // FMT sub-chunk
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // Subchunk size
  view.setUint16(20, format, true); // Audio format (PCM)
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * (bitDepth / 8), true); // Byte rate
  view.setUint16(32, numChannels * (bitDepth / 8), true); // Block align
  view.setUint16(34, bitDepth, true);
  
  // Data sub-chunk
  writeString(view, 36, 'data');
  view.setUint32(40, dataLength, true);
  
  // Write the PCM samples
  const offset = 44;
  const bytesPerSample = bitDepth / 8;
  let pos = offset;
  
  for (let i = 0; i < buffer.length; i++) {
    for (let channel = 0; channel < numChannels; channel++) {
      const sample = Math.max(-1, Math.min(1, buffer.getChannelData(channel)[i]));
      
      // Scale to 16-bit range
      const value = sample < 0 ? sample * 0x8000 : sample * 0x7FFF;
      
      if (bytesPerSample === 2) {
        view.setInt16(pos, value, true);
      } else if (bytesPerSample === 4) {
        view.setFloat32(pos, sample, true);
      }
      
      pos += bytesPerSample;
    }
  }
  
  return new Blob([view], { type: 'audio/wav' });
}

/**
 * Helper function to write a string to a DataView
 */
function writeString(view, offset, string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

