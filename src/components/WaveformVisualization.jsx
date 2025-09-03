import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';

function WaveformVisualization({
  waveformData = [],
  currentTime = 0,
  duration = 0,
  isPlaying = false,
  onSeek = () => {},
  height = 128,
  barWidth = 2,
  barGap = 1,
  barColor = 'hsl(217, 91%, 60%)',
  progressColor = 'hsl(173, 65%, 50%)',
  backgroundColor = 'hsl(220, 24%, 12%)',
  cursorColor = 'hsl(173, 65%, 50%)',
  selectionColor = 'hsla(217, 91%, 60%, 0.3)',
  zoom = 1,
  selection = null
}) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectionStart, setSelectionStart] = useState(null);
  const [selectionEnd, setSelectionEnd] = useState(null);
  const [hovering, setHovering] = useState(false);
  
  // Draw the waveform
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || waveformData.length === 0) return;
    
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const containerWidth = containerRef.current.offsetWidth;
    
    // Set canvas dimensions accounting for device pixel ratio
    canvas.width = containerWidth * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${containerWidth}px`;
    canvas.style.height = `${height}px`;
    
    // Scale context for retina displays
    ctx.scale(dpr, dpr);
    
    // Clear canvas
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, containerWidth, height);
    
    // Calculate bar dimensions
    const totalBarWidth = barWidth + barGap;
    const visibleBars = Math.min(
      waveformData.length,
      Math.ceil(containerWidth / totalBarWidth)
    );
    
    // Calculate which portion of the waveform to display based on zoom
    const dataStep = Math.max(1, Math.floor(waveformData.length / visibleBars / zoom));
    const startIdx = 0; // Could be adjusted for scrolling
    
    // Calculate playhead position
    const playheadX = duration > 0 ? (currentTime / duration) * containerWidth : 0;
    
    // Draw waveform bars
    for (let i = 0; i < visibleBars; i++) {
      const dataIdx = startIdx + i * dataStep;
      if (dataIdx >= waveformData.length) break;
      
      const amplitude = waveformData[dataIdx];
      const barHeight = amplitude * (height * 0.8); // 80% of canvas height
      
      const x = i * totalBarWidth;
      const y = (height - barHeight) / 2;
      
      // Determine if this bar is before or after the playhead
      const isPlayed = x <= playheadX;
      
      // Set color based on playback position
      ctx.fillStyle = isPlayed ? progressColor : barColor;
      
      // Draw the bar
      ctx.fillRect(x, y, barWidth, barHeight);
    }
    
    // Draw playhead
    if (playheadX > 0) {
      ctx.strokeStyle = cursorColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(playheadX, 0);
      ctx.lineTo(playheadX, height);
      ctx.stroke();
    }
    
    // Draw selection if active
    if (selection && selection.start !== null && selection.end !== null) {
      const startX = (selection.start / duration) * containerWidth;
      const endX = (selection.end / duration) * containerWidth;
      const selectionWidth = endX - startX;
      
      ctx.fillStyle = selectionColor;
      ctx.fillRect(startX, 0, selectionWidth, height);
      
      // Draw selection borders
      ctx.strokeStyle = progressColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(startX, 0);
      ctx.lineTo(startX, height);
      ctx.stroke();
      
      ctx.beginPath();
      ctx.moveTo(endX, 0);
      ctx.lineTo(endX, height);
      ctx.stroke();
    }
    
  }, [
    waveformData,
    currentTime,
    duration,
    isPlaying,
    height,
    barWidth,
    barGap,
    barColor,
    progressColor,
    backgroundColor,
    cursorColor,
    selectionColor,
    zoom,
    selection
  ]);
  
  // Handle mouse interactions
  const handleMouseDown = (e) => {
    if (!duration) return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const time = (x / rect.width) * duration;
    
    // If shift key is pressed, start selection
    if (e.shiftKey) {
      setIsSelecting(true);
      setSelectionStart(time);
      setSelectionEnd(time);
    } else {
      // Otherwise seek to position
      onSeek(time);
      setIsDragging(true);
    }
  };
  
  const handleMouseMove = (e) => {
    if (!duration) return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const time = (x / rect.width) * duration;
    
    if (isDragging) {
      onSeek(time);
    } else if (isSelecting) {
      setSelectionEnd(time);
    }
  };
  
  const handleMouseUp = () => {
    setIsDragging(false);
    
    if (isSelecting) {
      setIsSelecting(false);
      
      // Ensure start is before end
      if (selectionStart !== null && selectionEnd !== null) {
        const start = Math.min(selectionStart, selectionEnd);
        const end = Math.max(selectionStart, selectionEnd);
        
        // Call onSelection callback if provided
        if (typeof onSelection === 'function') {
          onSelection({ start, end });
        }
      }
    }
  };
  
  const handleMouseEnter = () => {
    setHovering(true);
  };
  
  const handleMouseLeave = () => {
    setHovering(false);
    setIsDragging(false);
    setIsSelecting(false);
  };
  
  return (
    <div 
      ref={containerRef}
      className="w-full bg-dark-bg rounded-lg overflow-hidden cursor-pointer"
      style={{ height: `${height}px` }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full"
      />
    </div>
  );
}

WaveformVisualization.propTypes = {
  waveformData: PropTypes.arrayOf(PropTypes.number),
  currentTime: PropTypes.number,
  duration: PropTypes.number,
  isPlaying: PropTypes.bool,
  onSeek: PropTypes.func,
  onSelection: PropTypes.func,
  height: PropTypes.number,
  barWidth: PropTypes.number,
  barGap: PropTypes.number,
  barColor: PropTypes.string,
  progressColor: PropTypes.string,
  backgroundColor: PropTypes.string,
  cursorColor: PropTypes.string,
  selectionColor: PropTypes.string,
  zoom: PropTypes.number,
  selection: PropTypes.shape({
    start: PropTypes.number,
    end: PropTypes.number
  })
};

export default WaveformVisualization;

