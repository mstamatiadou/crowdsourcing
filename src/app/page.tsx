// Environmental Sound Crowdsourcing App - Submit Recording

'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RecordingForm } from '@/components/recording-form';
import { RecordingPreview } from '@/components/recording-preview';
import { Toaster } from '@/components/ui/toaster';
import { useToast } from '@/hooks/use-toast';
import { addRecording } from '@/lib/mock-data';
import { Recording } from '@/types/recording';
import { Headphones } from 'lucide-react';

function App() {
  const [submittedRecording, setSubmittedRecording] = useState<Recording | null>(null);
  const { toast } = useToast();

  const handleSubmit = (data: any) => {
    const audioUrl = URL.createObjectURL(data.audioFile);
    const imageUrl = data.imageFile ? URL.createObjectURL(data.imageFile) : undefined;

    const audioElement = new Audio(audioUrl);
    audioElement.addEventListener('loadedmetadata', () => {
      const duration = Math.round(audioElement.duration);

      const recording = addRecording({
        audioUrl,
        imageUrl,
        category: data.category,
        location: data.location,
        coordinates: data.coordinates,
        description: data.description,
        tags: data.tags ? data.tags.split(',').map((tag: string) => tag.trim()) : [],
        duration,
        contributorName: data.contributorName,
      });

      setSubmittedRecording(recording);

      toast({
        title: 'Success!',
        description: 'Your audiovisual recording has been submitted.',
      });
    });
  };

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="flex items-center gap-3">
          <Headphones className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold">Environmental Sounds</h1>
        </div>

        {!submittedRecording ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Submit Sound Recording</CardTitle>
            </CardHeader>
            <CardContent>
              <RecordingForm onSubmit={handleSubmit} />
            </CardContent>
          </Card>
        ) : (
          <RecordingPreview recording={submittedRecording} />
        )}
      </div>
      <Toaster />
    </div>
  );
}

export default App;
