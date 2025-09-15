'use client';
import React, { useEffect, useRef, useState, useCallback } from 'react';
import Lottie from 'lottie-react';

const Heros = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [isClient, setIsClient] = useState(false);
  const [loaderData, setLoaderData] = useState(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const animationFrameRef = useRef<number | null>(null);
  
  // Total number of frames
  const totalFrames = 27;

  // Load Lottie animation data
  useEffect(() => {
    fetch('/animations/loader.json')
      .then(response => response.json())
      .then(data => setLoaderData(data))
      .catch(error => console.error('Error loading animation:', error));
  }, []);
  
  const render = useCallback((frameIndex: number) => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    
    if (!canvas || !context) return;
    
    // Ensure frameIndex is within bounds
    const clampedFrameIndex = Math.max(0, Math.min(totalFrames - 1, Math.floor(frameIndex)));
    const img = imagesRef.current[clampedFrameIndex];
    
    if (img && img.complete && img.naturalWidth > 0) {
      context.clearRect(0, 0, canvas.width, canvas.height);
      
      // Calculate aspect ratio and fit image to canvas
      const imgAspect = img.naturalWidth / img.naturalHeight;
      const canvasAspect = canvas.width / canvas.height;
      
      let drawWidth, drawHeight, offsetX, offsetY;
      
      if (imgAspect > canvasAspect) {
        drawHeight = canvas.height;
        drawWidth = drawHeight * imgAspect;
        offsetX = (canvas.width - drawWidth) / 2;
        offsetY = 0;
      } else {
        drawWidth = canvas.width;
        drawHeight = drawWidth / imgAspect;
        offsetX = 0;
        offsetY = (canvas.height - drawHeight) / 2;
      }
      
      context.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
    }
  }, [totalFrames]);
  
  useEffect(() => {
    // Set client-side flag to prevent hydration issues
    setIsClient(true);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isClient) return;
    
    // Set canvas size
    const setCanvasSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    
    setCanvasSize();
    
    // Load all frames
    let loadedCount = 0;
    const images: HTMLImageElement[] = [];
    
    const loadImages = async () => {
      const loadPromises = [];
      
      for (let i = 1; i <= totalFrames; i++) {
        const promise = new Promise<void>((resolve, reject) => {
          const img = new Image();
          img.src = `/Frames/Frame${i.toString().padStart(5, '0')}.png`;
          
          img.onload = () => {
            loadedCount++;
            setLoadProgress(Math.floor((loadedCount / totalFrames) * 100));
            resolve();
          };
          
          img.onerror = (error) => {
            console.error(`Failed to load frame ${i}:`, error);
            loadedCount++;
            setLoadProgress(Math.floor((loadedCount / totalFrames) * 100));
            resolve(); // Still resolve to continue loading other images
          };
          
          images[i - 1] = img; // Store in correct index
        });
        
        loadPromises.push(promise);
      }
      
      await Promise.all(loadPromises);
      imagesRef.current = images;
      setImagesLoaded(true);
    };
    
    // Handle resize
    const handleResize = () => {
      setCanvasSize();
    };
    
    window.addEventListener('resize', handleResize);
    loadImages();
    
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [isClient]);
  
  // Handle scroll animation
  useEffect(() => {
    if (!imagesLoaded || !isClient) return;
    
    let ticking = false;
    
    const updateFrame = () => {
      const container = containerRef.current;
      if (!container) return;
      
      const rect = container.getBoundingClientRect();
      const containerHeight = rect.height;
      const windowHeight = window.innerHeight;
      const scrollableHeight = containerHeight - windowHeight;
      
      // Calculate scroll progress (0 to 1)
      let scrollProgress = 0;
      if (scrollableHeight > 0) {
        scrollProgress = Math.max(0, Math.min(1, -rect.top / scrollableHeight));
      }
      
      // Calculate frame index based on scroll progress
      const frameIndex = scrollProgress * (totalFrames - 1);
      
      render(frameIndex);
      ticking = false;
    };
    
    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(updateFrame);
        ticking = true;
      }
    };
    
    // Initial render
    render(0);
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [imagesLoaded, render, totalFrames, isClient]);
  
  return (
    <>
      {/* Fullscreen Lottie Loader - Only visible while frames are loading */}
      {!imagesLoaded && (
        <div className="fixed inset-0 z-50 bg-black flex items-center justify-center">
          {loaderData ? (
            <Lottie 
              animationData={loaderData}
              loop={true}
              style={{ width: '100vw', height: '100vh' }}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white"></div>
            </div>
          )}
        </div>
      )}
      
      {/* Main Hero Section Container */}
      <div 
        ref={containerRef}
        className={`relative w-full bg-black transition-opacity duration-1000 ${!imagesLoaded ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
        style={{ height: '400vh' }} // Increased height for smoother scrolling
      >
        {/* Hero Canvas Section */}
        <div className="sticky top-0 w-full h-screen overflow-hidden">
          {isClient ? (
            <canvas
              ref={canvasRef}
              className="w-full h-full block"
            />
          ) : (
            <div className="w-full h-full bg-black" />
          )}
        </div>
      </div>
    </>
  );
};

export default Heros;
