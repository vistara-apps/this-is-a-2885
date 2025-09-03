import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Custom hook for audio processing
 * Provides methods for loading, playing, and manipulating audio
 */
export function useAudioProcessor() {
  const [audioBuffer, setAudioBuffer] = useState(null);
  const [waveformData, setWaveformData] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Refs for audio context and nodes
  const audioContextRef = useRef(null);
  const sourceNodeRef = useRef(null);
  const gainNodeRef = useRef(null);
  const analyserNodeRef = useRef(null);
  const startTimeRef = useRef(0);
  const pausedTimeRef = useRef(0);
  const animationFrameRef = useRef(null);
  
  // Initialize audio context
  useEffect(() => {
    // Create audio context
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    audioContextRef.current = new AudioContext();
    
    // Create gain node
    gainNodeRef.current = audioContextRef.current.createGain();
    gainNodeRef.current.gain.value = 1.0;
    
    // Create analyser node
    analyserNodeRef.current = audioContextRef.current.createAnalyser();
    analyserNodeRef.current.fftSize = 2048;
    
    // Connect nodes
    gainNodeRef.current.connect(analyserNodeRef.current);
    analyserNodeRef.current.connect(audioContextRef.current.destination);
    
    // Clean up on unmount
    return () => {
      if (sourceNodeRef.current) {
        sourceNodeRef.current.stop();
        sourceNodeRef.current.disconnect();
      }
      
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      
      if (audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
    };
  }, []);
  
  // Update current time during playback
  const updateTime = useCallback(() => {
    if (isPlaying && audioContextRef.current) {
      const elapsed = audioContextRef.current.currentTime - startTimeRef.current;
      const newTime = pausedTimeRef.current + elapsed;
      
      if (newTime <= duration) {
        setCurrentTime(newTime);
        animationFrameRef.current = requestAnimationFrame(updateTime);
      } else {
        // End of playback
        setIsPlaying(false);
        setCurrentTime(0);
        pausedTimeRef.current = 0;
      }
    }
  }, [isPlaying, duration]);
  
  // Start/resume playback
  const play = useCallback((startTime = null) => {
    if (!audioBuffer) return;
    
    // If already playing, stop current playback
    if (sourceNodeRef.current) {
      sourceNodeRef.current.stop();
      sourceNodeRef.current.disconnect();
    }
    
    // Create new source node
    sourceNodeRef.current = audioContextRef.current.createBufferSource();
    sourceNodeRef.current.buffer = audioBuffer;
    sourceNodeRef.current.connect(gainNodeRef.current);
    
    // Set start time
    if (startTime !== null) {
      pausedTimeRef.current = startTime;
    }
    
    // Start playback
    sourceNodeRef.current.start(0, pausedTimeRef.current);
    startTimeRef.current = audioContextRef.current.currentTime;
    setIsPlaying(true);
    
    // Start time update
    animationFrameRef.current = requestAnimationFrame(updateTime);
  }, [audioBuffer, updateTime]);
  
  // Pause playback
  const pause = useCallback(() => {
    if (!isPlaying) return;
    
    // Stop source node
    if (sourceNodeRef.current) {
      sourceNodeRef.current.stop();
      sourceNodeRef.current.disconnect();
    }
    
    // Update paused time
    const elapsed = audioContextRef.current.currentTime - startTimeRef.current;
    pausedTimeRef.current += elapsed;
    
    // Stop animation frame
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    
    setIsPlaying(false);
  }, [isPlaying]);
  
  // Stop playback
  const stop = useCallback(() => {
    // Stop source node
    if (sourceNodeRef.current) {
      sourceNodeRef.current.stop();
      sourceNodeRef.current.disconnect();
    }
    
    // Reset time
    pausedTimeRef.current = 0;
    
    // Stop animation frame
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    
    setIsPlaying(false);
    setCurrentTime(0);
  }, []);
  
  // Seek to a specific time
  const seek = useCallback((time) => {
    if (!audioBuffer) return;
    
    // Ensure time is within bounds
    const clampedTime = Math.max(0, Math.min(time, duration));
    
    // Update paused time
    pausedTimeRef.current = clampedTime;
    
    // Update current time
    setCurrentTime(clampedTime);
    
    // If playing, restart playback from new position
    if (isPlaying) {
      play();
    }
  }, [audioBuffer, duration, isPlaying, play]);
  
  // Set volume
  const setVolume = useCallback((volume) => {
    if (!gainNodeRef.current) return;
    
    // Ensure volume is within bounds
    const clampedVolume = Math.max(0, Math.min(volume, 1));
    
    // Set gain value
    gainNodeRef.current.gain.value = clampedVolume;
  }, []);
  
  // Generate waveform data from audio buffer
  const generateWaveformData = useCallback((buffer, numPoints = 100) => {
    if (!buffer) return [];
    
    const channelData = buffer.getChannelData(0);
    const blockSize = Math.floor(channelData.length / numPoints);
    const waveform = [];
    
    for (let i = 0; i < numPoints; i++) {
      const start = i * blockSize;
      const end = start + blockSize;
      let max = 0;
      
      for (let j = start; j < end; j++) {
        const amplitude = Math.abs(channelData[j]);
        if (amplitude > max) {
          max = amplitude;
        }
      }
      
      waveform.push(max);
    }
    
    return waveform;
  }, []);
  
  // Load audio from URL
  const loadAudio = useCallback(async (url) => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Fetch audio data
      const response = await fetch(url);
      const arrayBuffer = await response.arrayBuffer();
      
      // Decode audio data
      const buffer = await audioContextRef.current.decodeAudioData(arrayBuffer);
      
      // Set audio buffer and duration
      setAudioBuffer(buffer);
      setDuration(buffer.duration);
      
      // Generate waveform data
      const waveform = generateWaveformData(buffer);
      setWaveformData(waveform);
      
      // Reset playback state
      stop();
      
      return buffer;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [generateWaveformData, stop]);
  
  // Chop audio at specific points
  const chopAudio = useCallback((startTime, endTime) => {
    if (!audioBuffer) return null;
    
    // Ensure times are within bounds
    const clampedStartTime = Math.max(0, Math.min(startTime, duration));
    const clampedEndTime = Math.max(clampedStartTime, Math.min(endTime, duration));
    
    // Calculate sample positions
    const sampleRate = audioBuffer.sampleRate;
    const startSample = Math.floor(clampedStartTime * sampleRate);
    const endSample = Math.floor(clampedEndTime * sampleRate);
    const length = endSample - startSample;
    
    // Create new buffer for the chopped section
    const choppedBuffer = audioContextRef.current.createBuffer(
      audioBuffer.numberOfChannels,
      length,
      sampleRate
    );
    
    // Copy data from original buffer to chopped buffer
    for (let channel = 0; channel < audioBuffer.numberOfChannels; channel++) {
      const originalData = audioBuffer.getChannelData(channel);
      const choppedData = choppedBuffer.getChannelData(channel);
      
      for (let i = 0; i < length; i++) {
        choppedData[i] = originalData[startSample + i];
      }
    }
    
    return choppedBuffer;
  }, [audioBuffer, duration]);
  
  // Loop audio between specific points
  const loopAudio = useCallback((startTime, endTime, totalDuration) => {
    if (!audioBuffer) return null;
    
    // Ensure times are within bounds
    const clampedStartTime = Math.max(0, Math.min(startTime, duration));
    const clampedEndTime = Math.max(clampedStartTime, Math.min(endTime, duration));
    
    // Calculate sample positions
    const sampleRate = audioBuffer.sampleRate;
    const startSample = Math.floor(clampedStartTime * sampleRate);
    const endSample = Math.floor(clampedEndTime * sampleRate);
    const loopLength = endSample - startSample;
    
    // Calculate number of loops needed
    const loopDuration = clampedEndTime - clampedStartTime;
    const numLoops = Math.ceil(totalDuration / loopDuration);
    
    // Create new buffer for the looped section
    const loopedBuffer = audioContextRef.current.createBuffer(
      audioBuffer.numberOfChannels,
      loopLength * numLoops,
      sampleRate
    );
    
    // Copy data from original buffer to looped buffer
    for (let channel = 0; channel < audioBuffer.numberOfChannels; channel++) {
      const originalData = audioBuffer.getChannelData(channel);
      const loopedData = loopedBuffer.getChannelData(channel);
      
      for (let loop = 0; loop < numLoops; loop++) {
        for (let i = 0; i < loopLength; i++) {
          loopedData[loop * loopLength + i] = originalData[startSample + i];
        }
      }
    }
    
    return loopedBuffer;
  }, [audioBuffer, duration]);
  
  // Apply fade in/out
  const applyFade = useCallback((buffer, fadeInDuration = 0, fadeOutDuration = 0) => {
    if (!buffer) return null;
    
    // Create a copy of the buffer
    const fadedBuffer = audioContextRef.current.createBuffer(
      buffer.numberOfChannels,
      buffer.length,
      buffer.sampleRate
    );
    
    // Calculate fade sample counts
    const fadeInSamples = Math.floor(fadeInDuration * buffer.sampleRate);
    const fadeOutSamples = Math.floor(fadeOutDuration * buffer.sampleRate);
    
    // Apply fade to each channel
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const originalData = buffer.getChannelData(channel);
      const fadedData = fadedBuffer.getChannelData(channel);
      
      // Copy and apply fade
      for (let i = 0; i < buffer.length; i++) {
        let gain = 1;
        
        // Fade in
        if (i < fadeInSamples) {
          gain = i / fadeInSamples;
        }
        
        // Fade out
        if (i > buffer.length - fadeOutSamples) {
          gain = (buffer.length - i) / fadeOutSamples;
        }
        
        fadedData[i] = originalData[i] * gain;
      }
    }
    
    return fadedBuffer;
  }, []);
  
  // Apply gain
  const applyGain = useCallback((buffer, gainValue) => {
    if (!buffer) return null;
    
    // Create a copy of the buffer
    const gainedBuffer = audioContextRef.current.createBuffer(
      buffer.numberOfChannels,
      buffer.length,
      buffer.sampleRate
    );
    
    // Apply gain to each channel
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const originalData = buffer.getChannelData(channel);
      const gainedData = gainedBuffer.getChannelData(channel);
      
      // Copy and apply gain
      for (let i = 0; i < buffer.length; i++) {
        gainedData[i] = originalData[i] * gainValue;
      }
    }
    
    return gainedBuffer;
  }, []);
  
  // Combine multiple audio buffers
  const combineBuffers = useCallback((buffers, offsets) => {
    if (!buffers || buffers.length === 0) return null;
    
    // Find the total duration
    let totalLength = 0;
    const sampleRate = audioContextRef.current.sampleRate;
    
    for (let i = 0; i < buffers.length; i++) {
      const buffer = buffers[i];
      const offset = offsets[i] || 0;
      const endSample = Math.floor((offset + buffer.duration) * sampleRate);
      totalLength = Math.max(totalLength, endSample);
    }
    
    // Create a new buffer for the combined audio
    const combinedBuffer = audioContextRef.current.createBuffer(
      2, // Always use stereo
      totalLength,
      sampleRate
    );
    
    // Mix buffers into the combined buffer
    for (let i = 0; i < buffers.length; i++) {
      const buffer = buffers[i];
      const offset = offsets[i] || 0;
      const offsetSamples = Math.floor(offset * sampleRate);
      
      // Mix each channel
      for (let channel = 0; channel < Math.min(2, buffer.numberOfChannels); channel++) {
        const combinedData = combinedBuffer.getChannelData(channel);
        const bufferData = buffer.getChannelData(Math.min(channel, buffer.numberOfChannels - 1));
        
        for (let j = 0; j < buffer.length; j++) {
          if (offsetSamples + j < combinedBuffer.length) {
            combinedData[offsetSamples + j] += bufferData[j];
          }
        }
      }
    }
    
    return combinedBuffer;
  }, []);
  
  return {
    audioBuffer,
    waveformData,
    isPlaying,
    currentTime,
    duration,
    isLoading,
    error,
    loadAudio,
    play,
    pause,
    stop,
    seek,
    setVolume,
    chopAudio,
    loopAudio,
    applyFade,
    applyGain,
    combineBuffers,
    generateWaveformData
  };
}

