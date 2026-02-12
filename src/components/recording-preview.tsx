// Preview card for newly submitted recording

'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Recording } from '@/types/recording';
import { MapPin, Calendar, User, Tag, ImageIcon } from 'lucide-react';

interface RecordingPreviewProps {
  recording: Recording;
}

export function RecordingPreview({ recording }: RecordingPreviewProps) {
  const formattedDate = new Date(recording.submittedDate).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const durationMinutes = Math.floor(recording.duration / 60);
  const durationSeconds = recording.duration % 60;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">Recording Submitted Successfully!</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-sm">
            <Tag className="h-4 w-4 text-muted-foreground" />
            <span className="font-semibold">{recording.category.charAt(0).toUpperCase() + recording.category.slice(1)}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <div className="flex flex-col gap-1">
              <span>{recording.location}</span>
              {recording.coordinates && (
                <span className="text-xs text-muted-foreground">
                  {recording.coordinates.lat.toFixed(6)}, {recording.coordinates.lng.toFixed(6)}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span>{formattedDate}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <User className="h-4 w-4 text-muted-foreground" />
            <span>{recording.contributorName}</span>
          </div>
        </div>

        <div className="pt-2">
          <p className="text-sm text-muted-foreground">{recording.description}</p>
        </div>

        {recording.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {recording.tags.map((tag, index) => (
              <span key={index} className="rounded-full bg-secondary px-3 py-1 text-xs">
                {tag}
              </span>
            ))}
          </div>
        )}

        <audio controls className="w-full">
          <source src={recording.audioUrl} />
          Your browser does not support the audio element.
        </audio>

        {recording.imageUrl && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <ImageIcon className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Captured Image</span>
            </div>
            <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
              <img src={recording.imageUrl} alt="Recording location" className="w-full h-full object-cover" />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
