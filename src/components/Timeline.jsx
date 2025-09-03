import React from 'react';
import { X, Volume2 } from 'lucide-react';
import { useProject } from '../context/ProjectContext';

function Timeline() {
  const { state, dispatch } = useProject();

  const removeFromTimeline = (id) => {
    dispatch({ type: 'REMOVE_FROM_TIMELINE', payload: id });
  };

  return (
    <div className="space-y-4">
      {state.timeline.length === 0 ? (
        <div className="text-center py-8 text-gray-400">
          <p>No samples in timeline</p>
          <p className="text-sm mt-1">Drag samples from the library to get started</p>
        </div>
      ) : (
        <div className="space-y-2">
          {state.timeline.map((item, index) => (
            <div
              key={item.id}
              className="flex items-center bg-dark-bg border border-dark-border rounded-lg p-3"
            >
              <div className="flex-1 flex items-center space-x-3">
                <div className="w-8 h-8 bg-primary bg-opacity-20 rounded flex items-center justify-center text-primary font-semibold text-sm">
                  {index + 1}
                </div>
                
                <div className="flex-1">
                  <h4 className="text-white font-medium">{item.name}</h4>
                  <p className="text-sm text-gray-400">
                    {item.sample?.artist} • {item.duration}
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <Volume2 className="w-4 h-4 text-gray-400" />
                  <input
                    type="range"
                    min="0"
                    max="100"
                    defaultValue="80"
                    className="w-16"
                  />
                </div>

                <button
                  onClick={() => removeFromTimeline(item.id)}
                  className="p-1 text-gray-400 hover:text-red-400 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Timeline representation */}
              <div className="w-64 h-8 bg-dark-surface rounded ml-4 relative overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-primary to-purple-500 rounded"
                  style={{ width: '60%' }}
                />
                <div className="absolute inset-0 flex items-center justify-center text-xs text-white">
                  {item.duration}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Timeline;