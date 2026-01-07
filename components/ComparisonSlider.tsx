/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useState, useRef, useEffect } from 'react';
import { ChevronsLeftRight } from 'lucide-react';

interface ComparisonSliderProps {
  original: string;
  generated: string;
}

export const ComparisonSlider: React.FC<ComparisonSliderProps> = ({ original, generated }) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  const handleMove = (clientX: number) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
      const percentage = (x / rect.width) * 100;
      setSliderPosition(percentage);
    }
  };

  const onMouseDown = () => (isDragging.current = true);
  const onMouseUp = () => (isDragging.current = false);
  const onMouseMove = (e: React.MouseEvent) => {
    if (isDragging.current) handleMove(e.clientX);
  };
  const onTouchMove = (e: React.TouchEvent) => {
     handleMove(e.touches[0].clientX);
  }

  useEffect(() => {
    document.addEventListener('mouseup', onMouseUp);
    return () => document.removeEventListener('mouseup', onMouseUp);
  }, []);

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-[500px] rounded-2xl overflow-hidden select-none cursor-ew-resize shadow-md"
      onMouseMove={onMouseMove}
      onTouchMove={onTouchMove}
      onMouseDown={onMouseDown}
    >
      {/* Generated Image (Background) */}
      <img src={generated} alt="After" className="absolute inset-0 w-full h-full object-contain bg-gray-100" />
      
      {/* Original Image (Foreground - Clipped) */}
      <div 
        className="absolute inset-0 h-full overflow-hidden bg-gray-100"
        style={{ width: `${sliderPosition}%` }}
      >
        <img 
          src={original} 
          alt="Before" 
          className="absolute inset-0 h-full max-w-none object-contain"
          style={{ width: containerRef.current?.offsetWidth || '100%' }}
        />
        <div className="absolute top-4 left-4 bg-black/50 text-white px-2 py-1 rounded text-xs font-bold backdrop-blur-sm">Original</div>
      </div>
      
      <div className="absolute top-4 right-4 bg-primary/80 text-white px-2 py-1 rounded text-xs font-bold backdrop-blur-sm">Result</div>

      {/* Slider Handle */}
      <div 
        className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize shadow-[0_0_10px_rgba(0,0,0,0.3)] z-10 flex items-center justify-center"
        style={{ left: `${sliderPosition}%` }}
      >
        <div className="w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center -ml-3.5">
          <ChevronsLeftRight size={16} className="text-primary" />
        </div>
      </div>
    </div>
  );
};
