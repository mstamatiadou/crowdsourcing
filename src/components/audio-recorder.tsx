// Audio recorder component with record, pause, and stop controls

'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useAudioRecorder } from '@/hooks/use-audio-recorder';
import { Mic, Square, Pause, Play, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface AudioRecorderProps {
  onRecordingComplete: (file: File) => void;
}

export function AudioRecorder({ onRecordingComplete }: AudioRecorderProps) {
  const { toast } = useToast();
  const {
    isRecording,
    isPaused,
    recordingTime,
    audioBlob,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    clearRecording,
  } = useAudioRecorder();

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartRecording = async () => {
    try {
      await startRecording();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to access microphone. Please grant permission.',
        variant: 'destructive',
      });
    }
  };

  const handleUseRecording = () => {
    if (audioBlob) {
      const file = new File([audioBlob], `recording-${Date.now()}.webm`, {
        type: 'audio/webm',
      });
      onRecordingComplete(file);
      clearRecording();
    }
  };

  return (
    <div className="space-y-4">
      {!isRecording && !audioBlob && (
        <Button type="button" variant="outline" className="w-full" onClick={handleStartRecording}>
          <Mic className="mr-2 h-4 w-4" />
          Record Audio
        </Button>
      )}

      {isRecording && (
        <div className="rounded-lg border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-red-500 animate-pulse" />
              <span className="text-sm font-medium">Recording</span>
            </div>
            <span className="text-lg font-mono">{formatTime(recordingTime)}</span>
          </div>

          <div className="flex gap-2">
            {!isPaused ? (
              <Button type="button" variant="outline" size="sm" onClick={pauseRecording} className="flex-1">
                <Pause className="mr-2 h-4 w-4" />
                Pause
              </Button>
            ) : (
              <Button type="button" variant="outline" size="sm" onClick={resumeRecording} className="flex-1">
                <Play className="mr-2 h-4 w-4" />
                Resume
              </Button>
            )}
            <Button type="button" variant="default" size="sm" onClick={stopRecording} className="flex-1">
              <Square className="mr-2 h-4 w-4" />
              Stop
            </Button>
          </div>
        </div>
      )}

      {audioBlob && !isRecording && (
        <div className="rounded-lg border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Recording Complete</span>
            <span className="text-sm text-muted-foreground">{formatTime(recordingTime)}</span>
          </div>

          <audio controls className="w-full">
            <source src={URL.createObjectURL(audioBlob)} type="audio/webm" />
          </audio>

          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={clearRecording} className="flex-1">
              <Trash2 className="mr-2 h-4 w-4" />
              Discard
            </Button>
            <Button type="button" variant="default" size="sm" onClick={handleUseRecording} className="flex-1">
              Use Recording
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
