import React, { useRef, useEffect, useState } from 'react';

function WaveformEditor() {
  const canvasRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [playheadPosition, setPlayheadPosition] = useState(0.3);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width = canvas.offsetWidth * 2;
    const height = canvas.height = canvas.offsetHeight * 2;
    ctx.scale(2, 2);

    // Clear canvas
    ctx.fillStyle = 'hsl(220, 24%, 8%)';
    ctx.fillRect(0, 0, width / 2, height / 2);

    // Draw grid
    ctx.strokeStyle = 'hsl(220, 24%, 18%)';
    ctx.lineWidth = 0.5;
    
    // Vertical grid lines (time markers)
    for (let i = 0; i <= 10; i++) {
      const x = (i / 10) * (width / 2);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height / 2);
      ctx.stroke();
    }

    // Horizontal center line
    ctx.beginPath();
    ctx.moveTo(0, height / 4);
    ctx.lineTo(width / 2, height / 4);
    ctx.stroke();

    // Generate and draw waveform
    const samples = 200;
    const sampleWidth = (width / 2) / samples;
    
    ctx.strokeStyle = 'hsl(217, 91%, 60%)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    
    for (let i = 0; i < samples; i++) {
      const x = i * sampleWidth;
      const amplitude = Math.sin(i * 0.1) * 0.5 + Math.random() * 0.3 - 0.15;
      const y = (height / 4) + amplitude * (height / 8);
      
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();

    // Draw selection area (example)
    const selectionStart = 0.2 * (width / 2);
    const selectionEnd = 0.6 * (width / 2);
    
    ctx.fillStyle = 'hsla(173, 65%, 50%, 0.2)';
    ctx.fillRect(selectionStart, 0, selectionEnd - selectionStart, height / 2);

    // Draw playhead
    const playheadX = playheadPosition * (width / 2);
    ctx.strokeStyle = 'hsl(173, 65%, 50%)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(playheadX, 0);
    ctx.lineTo(playheadX, height / 2);
    ctx.stroke();

  }, [playheadPosition]);

  const handleMouseDown = (e) => {
    setIsDragging(true);
    updatePlayheadPosition(e);
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    updatePlayheadPosition(e);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const updatePlayheadPosition = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const position = x / rect.width;
    setPlayheadPosition(Math.max(0, Math.min(1, position)));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm text-gray-400">
        <span>0:00</span>
        <span>Current: {(playheadPosition * 10).toFixed(1)}s</span>
        <span>3:24</span>
      </div>
      
      <div 
        className="w-full h-32 bg-dark-bg rounded-lg cursor-crosshair overflow-hidden border border-dark-border"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <canvas
          ref={canvasRef}
          className="w-full h-full"
          style={{ width: '100%', height: '100%' }}
        />
      </div>

      <div className="flex items-center justify-between text-xs text-gray-400">
        <div className="flex space-x-4">
          <span>Zoom: 100%</span>
          <span>Selection: 2.4s - 6.8s</span>
        </div>
        <div className="flex space-x-2">
          <button className="px-2 py-1 bg-dark-surface rounded text-white hover:bg-dark-border transition-colors">
            Cut
          </button>
          <button className="px-2 py-1 bg-dark-surface rounded text-white hover:bg-dark-border transition-colors">
            Loop
          </button>
        </div>
      </div>
    </div>
  );
}

export default WaveformEditor;