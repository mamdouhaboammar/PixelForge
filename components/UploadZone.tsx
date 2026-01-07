/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useCallback, useState } from 'react';
import { UploadCloud, Loader2 } from 'lucide-react';

interface UploadZoneProps {
  onFileSelect: (base64: string, file?: File) => void;
  text: { title: string; desc: string };
}

export const UploadZone: React.FC<UploadZoneProps> = ({ onFileSelect, text }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const processFile = useCallback(async (file: File) => {
    if (!file || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return;

    setIsProcessing(true);
    
    // Performance Optimization:
    // 1. Create a Blob URL immediately for instant UI feedback (if we were passing it up).
    // 2. Use requestIdleCallback or setTimeout to defer the heavy Base64 conversion
    //    so we don't block the drag-drop animation frame.
    
    setTimeout(() => {
        const reader = new FileReader();
        reader.onloadend = () => {
            // Pass the heavy Base64 string up
            onFileSelect(reader.result as string, file);
            setIsProcessing(false);
        };
        reader.readAsDataURL(file);
    }, 50); // Small delay to allow UI to settle

  }, [onFileSelect]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        // Handle batch dropping
        Array.from(e.dataTransfer.files).forEach(file => processFile(file));
    }
  }, [processFile]);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  return (
    <div
      onDrop={onDrop}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      className={`relative w-full h-64 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all duration-300 cursor-pointer group
        ${isDragging ? 'border-primary bg-blue-50 scale-[1.02]' : 'border-gray-200 bg-gray-50 hover:bg-gray-100 hover:border-gray-300'}
      `}
    >
        <input 
            type="file" 
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            accept="image/png, image/jpeg, image/webp"
            multiple
            onChange={(e) => {
              if (e.target.files) {
                Array.from(e.target.files).forEach(file => processFile(file));
              }
            }}
        />
      
      {isProcessing ? (
          <div className="flex flex-col items-center animate-pulse">
              <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
              <p className="text-sm font-medium text-text-muted">Optimizing asset...</p>
          </div>
      ) : (
          <>
            <div className={`h-16 w-16 rounded-full bg-white flex items-center justify-center shadow-sm mb-4 transition-transform duration-300 group-hover:scale-110 ${isDragging ? 'scale-110' : ''}`}>
                <UploadCloud className={`w-8 h-8 ${isDragging ? 'text-primary' : 'text-gray-400'}`} />
            </div>
            <h3 className="text-lg font-medium text-text-main mb-1">{text.title}</h3>
            <p className="text-sm text-text-muted">{text.desc}</p>
          </>
      )}
    </div>
  );
};