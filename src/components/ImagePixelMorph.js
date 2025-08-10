import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const ImagePixelMorph = () => {
  const [currentImage, setCurrentImage] = useState(0);
  const [pixels, setPixels] = useState([]);
  const [isExiting, setIsExiting] = useState(false);
  const canvasRef = useRef(null);

  // 실제 이미지 경로들
  const images = [
    '/images/tomato-dots.png',
    '/images/tomato-pixels.png'
  ];

  // 백업 이미지들
  const fallbackImages = [
    'https://via.placeholder.com/400x400/ff6b6b/ffffff?text=🍅+Image+1',
    'https://via.placeholder.com/400x400/74b9ff/ffffff?text=🍅+Image+2'
  ];

  const extractPixelsFromImage = (imageUrl, callback) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = () => {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      
      canvas.width = 400;
      canvas.height = 400;
      
      ctx.clearRect(0, 0, 400, 400);
      ctx.drawImage(img, 0, 0, 400, 400);
      
      try {
        const imageData = ctx.getImageData(0, 0, 400, 400);
        const data = imageData.data;
        
        const pixelArray = [];
        const pixelSize = 4;
        
        for (let y = 0; y < 400; y += pixelSize) {
          for (let x = 0; x < 400; x += pixelSize) {
            const index = (y * 400 + x) * 4;
            const r = data[index];
            const g = data[index + 1];
            const b = data[index + 2];
            const a = data[index + 3];
            
            if (a > 20) {
              const centerX = 200;
              const centerY = 200;
              const distance = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
              
              pixelArray.push({
                id: `${x}-${y}`,
                x: x,
                y: y,
                color: `rgba(${r}, ${g}, ${b}, ${a / 255})`,
                size: pixelSize - 0.5,
                distance: distance,
                enterDelay: distance * 0.002, // 중심에서 바깥으로
                exitDelay: (280 - distance) * 0.002 // 바깥에서 중심으로
              });
            }
          }
        }
        
        callback(pixelArray);
      } catch (error) {
        if (imageUrl !== fallbackImages[currentImage]) {
          extractPixelsFromImage(fallbackImages[currentImage], callback);
        }
      }
    };
    
    img.onerror = () => {
      if (imageUrl !== fallbackImages[currentImage]) {
        extractPixelsFromImage(fallbackImages[currentImage], callback);
      }
    };
    
    img.src = imageUrl;
  };

  useEffect(() => {
    extractPixelsFromImage(images[currentImage], setPixels);
  }, []);

  const handleTransform = () => {
    // 1단계: 현재 이미지 사라지기 시작
    setIsExiting(true);
    
    // 2단계: 1.5초 후 새 이미지로 교체
    setTimeout(() => {
      const nextImage = (currentImage + 1) % images.length;
      setCurrentImage(nextImage);
      extractPixelsFromImage(images[nextImage], setPixels);
      setIsExiting(false);
    }, 1500);
  };

  // 무한 반복
  useEffect(() => {
    const interval = setInterval(() => {
      handleTransform();
    }, 4000);
    
    return () => clearInterval(interval);
  }, [currentImage]);

  const renderPixels = () => {
    const centerX = 200;
    const centerY = 200;
    
    return pixels.map((pixel, index) => (
      <motion.div
        key={pixel.id}
        className="absolute"
        style={{
          left: pixel.x,
          top: pixel.y,
          width: pixel.size,
          height: pixel.size,
          backgroundColor: pixel.color,
        }}
        initial={{ 
          scale: 0,
          opacity: 0,
          x: centerX - pixel.x - pixel.size/2,
          y: centerY - pixel.y - pixel.size/2,
          rotate: 0
        }}
        animate={isExiting ? {
          // 사라질 때: 중심으로 빨려들어감
          scale: 0,
          opacity: 0,
          x: centerX - pixel.x - pixel.size/2,
          y: centerY - pixel.y - pixel.size/2,
          rotate: 360 + Math.random() * 360
        } : {
          // 나타날 때: 중심에서 퍼져나감
          scale: 1,
          opacity: 1,
          x: 0,
          y: 0,
          rotate: 0
        }}
        transition={{
          duration: 1.2,
          delay: isExiting ? pixel.exitDelay : pixel.enterDelay,
          ease: "easeInOut"
        }}
      />
    ));
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-black">
      <canvas ref={canvasRef} style={{ display: 'none' }} />
      
      <div 
        className="relative bg-white rounded-lg shadow-2xl"
        style={{ 
          width: '420px', 
          height: '420px'
        }}
      >
        <div className="relative w-full h-full p-2">
          {renderPixels()}
        </div>
      </div>
    </div>
  );
};

export default ImagePixelMorph;