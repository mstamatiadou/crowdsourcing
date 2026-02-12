// Custom hook for mobile camera image capture

import { useState, useRef } from 'react';

export function useImageCapture() {
  const [capturedImage, setCapturedImage] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      return true;
    } catch (error) {
      console.error('Failed to start camera:', error);
      throw error;
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  const captureImage = (): Blob | null => {
    if (!videoRef.current) return null;

    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const context = canvas.getContext('2d');
    
    if (!context) return null;

    context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);

    return new Promise<Blob>((resolve) => {
      canvas.toBlob((blob) => {
        if (blob) {
          setCapturedImage(blob);
          setPreviewUrl(URL.createObjectURL(blob));
          stopCamera();
          resolve(blob);
        }
      }, 'image/jpeg', 0.9);
    }) as any;
  };

  const clearImage = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setCapturedImage(null);
    setPreviewUrl(null);
  };

  return {
    videoRef,
    capturedImage,
    previewUrl,
    startCamera,
    stopCamera,
    captureImage,
    clearImage,
  };
}
