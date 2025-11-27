import React, { useRef, useEffect, useState } from 'react';
import { EyeRegion } from '../types';

interface PixelCanvasProps {
  src: string;
  pixelSize: number; // Size of the 'pixels'. 1 = full res, 10 = blocky
  eyeRegion: EyeRegion;
  className?: string;
}

export const PixelCanvas: React.FC<PixelCanvasProps> = ({ src, pixelSize, eyeRegion, className }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  // Load image once
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.src = src;
    img.onload = () => {
      imgRef.current = img;
      setImageLoaded(true);
    };
  }, [src]);

  // Draw effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imgRef.current || !imageLoaded) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = imgRef.current;
    
    // Set canvas dimensions to match image aspect ratio
    const maxWidth = 500;
    const scale = Math.min(1, maxWidth / img.width);
    
    canvas.width = img.width * scale;
    canvas.height = img.height * scale;

    // 1. Draw full image clearly first
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    // If pixelSize is small enough (game won), just show clear image
    if (pixelSize <= 2) return;

    // 2. Pixelate only the eyes
    // Calculate strip coordinates
    const stripY = canvas.height * (eyeRegion.y / 100);
    const stripH = canvas.height * (eyeRegion.h / 100);
    const stripX = 0;
    const stripW = canvas.width;

    // Turn off smoothing for pixel art look in the strip
    ctx.imageSmoothingEnabled = false;

    // Create a temporary canvas for the strip processing
    const tempCanvas = document.createElement('canvas');
    // The size of the temp canvas determines the pixelation amount
    // Smaller temp canvas = larger pixels when drawn back
    const pixelFactor = Math.max(1, pixelSize);
    
    // Calculate how many "blocks" wide/high the strip should be
    const w = Math.ceil(stripW / pixelFactor);
    const h = Math.ceil(stripH / pixelFactor);

    tempCanvas.width = w;
    tempCanvas.height = h;
    const tempCtx = tempCanvas.getContext('2d');

    if (tempCtx) {
      tempCtx.imageSmoothingEnabled = false;
      
      // Draw just the strip slice into the tiny canvas
      // source coords: full resolution relative to original image size? 
      // No, we are drawing from the scaled image we already drew? 
      // Better to draw from original image to get colors right.
      
      // Calculate source coordinates in the original image
      const srcY = img.height * (eyeRegion.y / 100);
      const srcH = img.height * (eyeRegion.h / 100);
      
      // Draw tiny version of the strip
      tempCtx.drawImage(img, 0, srcY, img.width, srcH, 0, 0, w, h);

      // Draw it back to the main canvas, scaled up to fill the strip area
      ctx.drawImage(tempCanvas, 0, 0, w, h, stripX, stripY, stripW, stripH);
    }
    
  }, [imageLoaded, pixelSize, src, eyeRegion]);

  return (
    <div className={`relative overflow-hidden rounded-xl shadow-2xl border-4 border-slate-700 bg-slate-800 ${className}`}>
        {!imageLoaded && (
            <div className="flex items-center justify-center w-full h-64 text-slate-500 animate-pulse">
                <i className="fas fa-image text-4xl mb-2"></i>
                <span>Loading pixels...</span>
            </div>
        )}
      <canvas 
        ref={canvasRef} 
        className="w-full h-full object-contain"
      />
    </div>
  );
};