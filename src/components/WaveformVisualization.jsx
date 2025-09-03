import React, { useEffect, useRef } from 'react';

function WaveformVisualization() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width = canvas.offsetWidth * 2; // For retina displays
    const height = canvas.height = canvas.offsetHeight * 2;
    ctx.scale(2, 2);

    // Clear canvas
    ctx.fillStyle = 'hsl(220, 24%, 12%)';
    ctx.fillRect(0, 0, width / 2, height / 2);

    // Generate waveform data
    const bars = 100;
    const barWidth = (width / 2) / bars;
    
    for (let i = 0; i < bars; i++) {
      const barHeight = Math.random() * (height / 4) + 10;
      const x = i * barWidth;
      const y = (height / 4) - barHeight / 2;

      // Create gradient
      const gradient = ctx.createLinearGradient(0, 0, 0, height / 2);
      gradient.addColorStop(0, 'hsl(217, 91%, 60%)');
      gradient.addColorStop(1, 'hsl(261, 80%, 60%)');

      ctx.fillStyle = gradient;
      ctx.fillRect(x, y, barWidth - 1, barHeight);
    }

    // Add playhead
    const playheadX = (width / 2) * 0.3; // 30% progress
    ctx.strokeStyle = 'hsl(173, 65%, 50%)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(playheadX, 0);
    ctx.lineTo(playheadX, height / 2);
    ctx.stroke();

  }, []);

  return (
    <div className="w-full h-32 bg-dark-bg rounded-lg overflow-hidden">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ width: '100%', height: '100%' }}
      />
    </div>
  );
}

export default WaveformVisualization;