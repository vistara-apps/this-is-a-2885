import React, { useState, useEffect, useCallback } from 'react';
import { Scissors, Repeat, ZoomIn, ZoomOut, Plus, Minus } from 'lucide-react';
import { useAudioProcessor } from '../hooks/useAudioProcessor';
import { useProject } from '../context/ProjectContext';
import WaveformVisualization from './WaveformVisualization';

function WaveformEditor() {
  const { state, dispatch } = useProject();
  const { selectedSample, isPlaying, currentTime } = state;
  
  const {
    waveformData,
    duration,
    isLoading,
    error,
    loadAudio,
    play,
    pause,
    stop,
    seek,
    chopAudio,
    loopAudio
  } = useAudioProcessor();
  
  const [zoom, setZoom] = useState(1);
  const [selection, setSelection] = useState({ start: null, end: null });
  const [chopPoints, setChopPoints] = useState([]);
  const [loopSettings, setLoopSettings] = useState({ enabled: false, start: null, end: null });
  
  // Load audio when selected sample changes
  useEffect(() => {
    if (selectedSample && selectedSample.previewUrl) {
      loadAudio(selectedSample.previewUrl);
    }
  }, [selectedSample, loadAudio]);
  
  // Handle play/pause from global state
  useEffect(() => {
    if (isPlaying) {
      play(currentTime);
    } else {
      pause();
    }
  }, [isPlaying, currentTime, play, pause]);
  
  // Handle selection
  const handleSelection = useCallback((newSelection) => {
    setSelection(newSelection);
  }, []);
  
  // Handle seek
  const handleSeek = useCallback((time) => {
    seek(time);
    dispatch({ type: 'SET_CURRENT_TIME', payload: time });
  }, [seek, dispatch]);
  
  // Handle zoom
  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 0.5, 5));
  };
  
  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 0.5, 0.5));
  };
  
  // Handle chop
  const handleChop = () => {
    if (selection.start !== null && selection.end !== null) {
      // Add selection points to chop points
      setChopPoints(prev => [...prev, selection.start, selection.end].sort((a, b) => a - b));
      
      // Clear selection
      setSelection({ start: null, end: null });
    }
  };
  
  // Handle loop
  const handleLoop = () => {
    if (selection.start !== null && selection.end !== null) {
      setLoopSettings({
        enabled: true,
        start: selection.start,
        end: selection.end
      });
      
      // Apply loop
      const loopResult = loopAudio(selection.start, selection.end, duration * 2);
      if (loopResult) {
        // Update waveform with looped audio
        // This would typically update the state with the new audio buffer and waveform
      }
    }
  };
  
  // Handle clear selection
  const handleClearSelection = () => {
    setSelection({ start: null, end: null });
  };
  
  // Format time as mm:ss
  const formatTime = (timeInSeconds) => {
    if (timeInSeconds === null || isNaN(timeInSeconds)) return '--:--';
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };
  
  return (
    <div className="space-y-4">
      {isLoading ? (
        <div className="flex items-center justify-center h-32 bg-dark-bg rounded-lg">
          <div className="animate-pulse text-gray-400">Loading audio...</div>
        </div>
      ) : error ? (
        <div className="flex items-center justify-center h-32 bg-dark-bg rounded-lg">
          <div className="text-red-400">Error: {error}</div>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between text-sm text-gray-400">
            <span>{formatTime(0)}</span>
            <span>Current: {formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
          
          <WaveformVisualization
            waveformData={waveformData}
            currentTime={currentTime}
            duration={duration}
            isPlaying={isPlaying}
            onSeek={handleSeek}
            onSelection={handleSelection}
            height={128}
            barWidth={2}
            barGap={1}
            zoom={zoom}
            selection={selection}
          />
          
          <div className="flex items-center justify-between text-xs text-gray-400">
            <div className="flex space-x-4">
              <div className="flex items-center space-x-2">
                <span>Zoom: {(zoom * 100).toFixed(0)}%</span>
                <button 
                  onClick={handleZoomIn}
                  className="p-1 bg-dark-surface rounded hover:bg-dark-border transition-colors"
                >
                  <ZoomIn className="w-3 h-3" />
                </button>
                <button 
                  onClick={handleZoomOut}
                  className="p-1 bg-dark-surface rounded hover:bg-dark-border transition-colors"
                >
                  <ZoomOut className="w-3 h-3" />
                </button>
              </div>
              
              {selection.start !== null && selection.end !== null && (
                <span>
                  Selection: {formatTime(selection.start)} - {formatTime(selection.end)}
                  <button 
                    onClick={handleClearSelection}
                    className="ml-2 text-gray-500 hover:text-white transition-colors"
                  >
                    ×
                  </button>
                </span>
              )}
            </div>
            
            <div className="flex space-x-2">
              <button 
                onClick={handleChop}
                disabled={selection.start === null || selection.end === null}
                className={`px-3 py-1 rounded flex items-center space-x-1 transition-colors ${
                  selection.start !== null && selection.end !== null
                    ? 'bg-primary text-white hover:bg-blue-600'
                    : 'bg-dark-surface text-gray-500 cursor-not-allowed'
                }`}
              >
                <Scissors className="w-3 h-3" />
                <span>Cut</span>
              </button>
              
              <button 
                onClick={handleLoop}
                disabled={selection.start === null || selection.end === null}
                className={`px-3 py-1 rounded flex items-center space-x-1 transition-colors ${
                  selection.start !== null && selection.end !== null
                    ? 'bg-primary text-white hover:bg-blue-600'
                    : 'bg-dark-surface text-gray-500 cursor-not-allowed'
                }`}
              >
                <Repeat className="w-3 h-3" />
                <span>Loop</span>
              </button>
            </div>
          </div>
          
          {chopPoints.length > 0 && (
            <div className="mt-4 p-3 bg-dark-surface rounded-lg">
              <h4 className="text-sm font-medium text-white mb-2">Chop Points</h4>
              <div className="flex flex-wrap gap-2">
                {chopPoints.map((point, index) => (
                  <div key={index} className="px-2 py-1 bg-dark-bg rounded text-xs text-gray-300">
                    {formatTime(point)}
                    <button 
                      onClick={() => setChopPoints(prev => prev.filter((_, i) => i !== index))}
                      className="ml-2 text-gray-500 hover:text-white transition-colors"
                    >
                      ×
                    </button>
                  </div>
                ))}
                <button 
                  onClick={() => setChopPoints([])}
                  className="px-2 py-1 bg-dark-bg rounded text-xs text-red-400 hover:text-red-300 transition-colors"
                >
                  Clear All
                </button>
              </div>
            </div>
          )}
          
          {loopSettings.enabled && (
            <div className="mt-4 p-3 bg-dark-surface rounded-lg">
              <h4 className="text-sm font-medium text-white mb-2">Loop Settings</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Start</label>
                  <div className="flex items-center">
                    <span className="text-white">{formatTime(loopSettings.start)}</span>
                    <button className="ml-2 p-1 bg-dark-bg rounded hover:bg-dark-border transition-colors">
                      <Minus className="w-3 h-3 text-gray-400" />
                    </button>
                    <button className="ml-1 p-1 bg-dark-bg rounded hover:bg-dark-border transition-colors">
                      <Plus className="w-3 h-3 text-gray-400" />
                    </button>
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs text-gray-400 mb-1">End</label>
                  <div className="flex items-center">
                    <span className="text-white">{formatTime(loopSettings.end)}</span>
                    <button className="ml-2 p-1 bg-dark-bg rounded hover:bg-dark-border transition-colors">
                      <Minus className="w-3 h-3 text-gray-400" />
                    </button>
                    <button className="ml-1 p-1 bg-dark-bg rounded hover:bg-dark-border transition-colors">
                      <Plus className="w-3 h-3 text-gray-400" />
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="mt-3 flex justify-end">
                <button 
                  onClick={() => setLoopSettings({ enabled: false, start: null, end: null })}
                  className="px-3 py-1 bg-dark-bg rounded text-xs text-red-400 hover:text-red-300 transition-colors"
                >
                  Remove Loop
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default WaveformEditor;

