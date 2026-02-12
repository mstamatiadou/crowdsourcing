// Image capture component with camera access and file upload

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useImageCapture } from '@/hooks/use-image-capture';
import { Camera, ImageIcon, Trash2, Upload } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ImageCaptureProps {
  onImageComplete: (file: File) => void;
}

export function ImageCapture({ onImageComplete }: ImageCaptureProps) {
  const { toast } = useToast();
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<{ file: File; url: string } | null>(null);
  
  const {
    videoRef,
    capturedImage,
    previewUrl,
    startCamera,
    stopCamera,
    captureImage,
    clearImage,
  } = useImageCapture();

  const handleStartCamera = async () => {
    try {
      await startCamera();
      setIsCameraActive(true);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to access camera. Please grant permission.',
        variant: 'destructive',
      });
    }
  };

  const handleCaptureImage = () => {
    const blob = captureImage();
    if (blob) {
      setIsCameraActive(false);
    }
  };

  const handleUseImage = () => {
    if (capturedImage) {
      const file = new File([capturedImage], `photo-${Date.now()}.jpg`, {
        type: 'image/jpeg',
      });
      onImageComplete(file);
      clearImage();
    } else if (uploadedImage) {
      onImageComplete(uploadedImage.file);
      handleClearUpload();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: 'Error',
          description: 'Image size must be less than 10MB',
          variant: 'destructive',
        });
        return;
      }
      const url = URL.createObjectURL(file);
      setUploadedImage({ file, url });
    }
  };

  const handleClearUpload = () => {
    if (uploadedImage) {
      URL.revokeObjectURL(uploadedImage.url);
      setUploadedImage(null);
    }
  };

  const handleCancelCamera = () => {
    stopCamera();
    setIsCameraActive(false);
  };

  const handleDiscard = () => {
    clearImage();
  };

  return (
    <div className="space-y-4">
      {!isCameraActive && !capturedImage && !uploadedImage && (
        <div className="flex flex-col gap-3">
          <Button type="button" variant="outline" className="w-full" onClick={handleStartCamera}>
            <Camera className="mr-2 h-4 w-4" />
            Capture Photo
          </Button>
          
          <div className="relative flex items-center">
            <div className="flex-grow border-t border-border"></div>
            <span className="mx-4 flex-shrink text-sm text-muted-foreground">or</span>
            <div className="flex-grow border-t border-border"></div>
          </div>

          <Button type="button" variant="outline" className="w-full" asChild>
            <label htmlFor="image-upload" className="cursor-pointer">
              <Upload className="mr-2 h-4 w-4" />
              Upload Image
              <input
                id="image-upload"
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                className="hidden"
                onChange={handleFileUpload}
              />
            </label>
          </Button>
        </div>
      )}

      {isCameraActive && (
        <div className="rounded-lg border bg-card p-4 space-y-3">
          <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={handleCancelCamera} className="flex-1">
              Cancel
            </Button>
            <Button type="button" variant="default" size="sm" onClick={handleCaptureImage} className="flex-1">
              <Camera className="mr-2 h-4 w-4" />
              Capture
            </Button>
          </div>
        </div>
      )}

      {capturedImage && previewUrl && (
        <div className="rounded-lg border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Image Captured</span>
            <ImageIcon className="h-4 w-4 text-muted-foreground" />
          </div>

          <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
            <img src={previewUrl} alt="Captured" className="w-full h-full object-cover" />
          </div>

          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={handleDiscard} className="flex-1">
              <Trash2 className="mr-2 h-4 w-4" />
              Discard
            </Button>
            <Button type="button" variant="default" size="sm" onClick={handleUseImage} className="flex-1">
              Use Image
            </Button>
          </div>
        </div>
      )}

      {uploadedImage && (
        <div className="rounded-lg border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Image Uploaded</span>
            <ImageIcon className="h-4 w-4 text-muted-foreground" />
          </div>

          <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
            <img src={uploadedImage.url} alt="Uploaded" className="w-full h-full object-cover" />
          </div>

          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={handleClearUpload} className="flex-1">
              <Trash2 className="mr-2 h-4 w-4" />
              Discard
            </Button>
            <Button type="button" variant="default" size="sm" onClick={handleUseImage} className="flex-1">
              Use Image
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
