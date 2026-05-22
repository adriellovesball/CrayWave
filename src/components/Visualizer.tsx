import React, { useEffect, useRef, useState } from 'react';
import { useAudio } from '../contexts/AudioContext';
import { Waves, Zap, Circle } from 'lucide-react';
import { cn } from '../lib/utils';

type VisualizerMode = 'bars' | 'circular' | 'wave';

export const Visualizer: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { analyzerRef, state, theme } = useAudio();
  const animationRef = useRef<number>(0);
  const [mode, setMode] = useState<VisualizerMode>('bars');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !analyzerRef.current) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const analyzer = analyzerRef.current;
    const bufferLength = analyzer.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      animationRef.current = requestAnimationFrame(draw);
      
      if (mode === 'bars') {
        analyzer.getByteFrequencyData(dataArray);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const barWidth = (canvas.width / (bufferLength / 2)) * 2;
        let x = 0;
        
        for (let i = 0; i < bufferLength / 2; i++) {
          const barHeight = (dataArray[i] / 255) * canvas.height;
          
          const hue = 330 + (i / (bufferLength / 2)) * 30; // 330-360 is pink/rose range
          ctx.fillStyle = `hsla(${hue}, 80%, 60%, ${dataArray[i] / 255})`;
          
          ctx.fillRect(x, canvas.height - barHeight, barWidth - 1, barHeight);
          x += barWidth;
        }
      } else if (mode === 'circular') {
        analyzer.getByteFrequencyData(dataArray);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const radius = 50;
        
        for (let i = 0; i < bufferLength; i++) {
          const barHeight = dataArray[i] / 2;
          const angle = (i / bufferLength) * Math.PI * 2;
          const x1 = centerX + Math.cos(angle) * radius;
          const y1 = centerY + Math.sin(angle) * radius;
          const x2 = centerX + Math.cos(angle) * (radius + barHeight);
          const y2 = centerY + Math.sin(angle) * (radius + barHeight);
          
          const hue = 330 + (i / bufferLength) * 30;
          ctx.strokeStyle = `hsla(${hue}, 80%, 60%, ${barHeight / 128})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
      } else if (mode === 'wave') {
        analyzer.getByteTimeDomainData(dataArray);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.lineWidth = 2;
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.8)'; // rose-500 equivalent
        ctx.beginPath();
        const sliceWidth = canvas.width / bufferLength;
        let x = 0;
        for (let i = 0; i < bufferLength; i++) {
          const v = dataArray[i] / 128.0;
          const y = (v * canvas.height) / 2;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          x += sliceWidth;
        }
        ctx.lineTo(canvas.width, canvas.height / 2);
        ctx.stroke();
      }
    };

    if (state.status === 'playing') {
      draw();
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      cancelAnimationFrame(animationRef.current);
    }

    return () => cancelAnimationFrame(animationRef.current);
  }, [state.status, analyzerRef, mode]);

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      <canvas 
        ref={canvasRef} 
        className={cn(
          "w-full h-40 opacity-60 transition-all",
          theme === 'dark' ? "mix-blend-screen" : "mix-blend-multiply"
        )}
        width={800} 
        height={200} 
      />
      <div className="flex items-center gap-4 p-1.5 rounded-full border transition-colors shadow-sm"
           style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}>
        {(['bars', 'circular', 'wave'] as VisualizerMode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={cn(
              "p-2 rounded-full transition-all duration-300",
              mode === m ? "bg-rose-500 text-white shadow-lg shadow-rose-500/20" : "hover:scale-110"
            )}
            style={{ color: mode === m ? 'white' : 'var(--text-tertiary)' }}
          >
            {m === 'bars' && <Zap className="w-4 h-4" />}
            {m === 'circular' && <Circle className="w-4 h-4" />}
            {m === 'wave' && <Waves className="w-4 h-4" />}
          </button>
        ))}
      </div>
    </div>
  );
};
