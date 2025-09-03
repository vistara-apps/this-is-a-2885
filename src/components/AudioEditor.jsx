import React, { useState, useRef } from 'react';
import { Play, Pause, Square, SkipBack, SkipForward, Volume2, Scissors, Copy, Trash2 } from 'lucide-react';
import { useProject } from '../context/ProjectContext';
import Timeline from './Timeline';
import WaveformEditor from './WaveformEditor';

function AudioEditor() {
  const { state, dispatch } = useProject();
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(80);
  const [selectedTool, setSelectedTool] = useState('select');

  const tools = [
    { id: 'select', label: 'Select', icon: '↖' },
    { id: 'cut', label: 'Cut', icon: Scissors },
    { id: 'copy', label: 'Copy', icon: Copy },
    { id: 'delete', label: 'Delete', icon: Trash2 },
  ];

  const handlePlay = () => {
    setIsPlaying(!isPlaying);
    dispatch({ type: 'SET_PLAYING', payload: !isPlaying });
  };

  const handleStop = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    dispatch({ type: 'SET_PLAYING', payload: false });
    dispatch({ type: 'SET_CURRENT_TIME', payload: 0 });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Audio Editor</h1>
        <div className="flex items-center space-x-4">
          <button className="bg-primary hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm transition-colors">
            Export
          </button>
          <button className="bg-dark-surface hover:bg-dark-border text-white px-4 py-2 rounded-lg text-sm transition-colors">
            Save Project
          </button>
        </div>
      </div>

      {/* Tool Bar */}
      <div className="gradient-card rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {tools.map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.id}
                  onClick={() => setSelectedTool(tool.id)}
                  className={`p-2 rounded-lg flex items-center space-x-2 transition-colors ${
                    selectedTool === tool.id
                      ? 'bg-primary text-white'
                      : 'bg-dark-bg text-gray-400 hover:text-white'
                  }`}
                >
                  {typeof Icon === 'string' ? (
                    <span className="text-lg">{Icon}</span>
                  ) : (
                    <Icon className="w-4 h-4" />
                  )}
                  <span className="text-sm">{tool.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center space-x-2">
            <Volume2 className="w-4 h-4 text-gray-400" />
            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={(e) => setVolume(e.target.value)}
              className="w-20"
            />
            <span className="text-sm text-gray-400 w-8">{volume}%</span>
          </div>
        </div>
      </div>

      {/* Transport Controls */}
      <div className="gradient-card rounded-lg p-6">
        <div className="flex items-center justify-center space-x-4">
          <button className="p-3 bg-dark-bg hover:bg-dark-border rounded-lg transition-colors">
            <SkipBack className="w-5 h-5 text-white" />
          </button>
          
          <button
            onClick={handlePlay}
            className="p-4 bg-primary hover:bg-blue-600 rounded-full transition-colors"
          >
            {isPlaying ? (
              <Pause className="w-6 h-6 text-white" />
            ) : (
              <Play className="w-6 h-6 text-white" />
            )}
          </button>

          <button
            onClick={handleStop}
            className="p-3 bg-dark-bg hover:bg-dark-border rounded-lg transition-colors"
          >
            <Square className="w-5 h-5 text-white" />
          </button>

          <button className="p-3 bg-dark-bg hover:bg-dark-border rounded-lg transition-colors">
            <SkipForward className="w-5 h-5 text-white" />
          </button>
        </div>

        <div className="mt-4 text-center">
          <div className="text-2xl font-mono text-white">
            {Math.floor(currentTime / 60)}:{(currentTime % 60).toFixed(0).padStart(2, '0')}
          </div>
          <div className="text-sm text-gray-400 mt-1">
            120 BPM • 4/4
          </div>
        </div>
      </div>

      {/* Waveform Editor */}
      <div className="gradient-card rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Waveform Editor</h3>
        <WaveformEditor />
      </div>

      {/* Timeline */}
      <div className="gradient-card rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Timeline</h3>
        <Timeline />
      </div>
    </div>
  );
}

export default AudioEditor;