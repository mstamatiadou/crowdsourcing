// Mobile-responsive recording submission form with audio upload capability

'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SOUND_CATEGORIES } from '@/types/recording';
import { useState, useCallback } from 'react';
import { AudioRecorder } from '@/components/audio-recorder';
import { ImageCapture } from '@/components/image-capture';
import { LocationCapture } from '@/components/location-capture';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ACCEPTED_AUDIO_TYPES = ['audio/mp3', 'audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/webm'];

const formSchema = z.object({
  audioFile: z
    .instanceof(File)
    .refine((file) => file.size <= MAX_FILE_SIZE, 'Max file size is 10MB')
    .refine((file) => ACCEPTED_AUDIO_TYPES.includes(file.type), 'Only .mp3, .wav, .ogg, and .webm formats are supported'),
  imageFile: z.instanceof(File).optional(),
  category: z.string().min(1, 'Please select a category'),
  location: z.string().min(2, 'Location must be at least 2 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  tags: z.string().optional(),
  contributorName: z.string().min(2, 'Name must be at least 2 characters'),
});

interface RecordingFormProps {
  onSubmit: (data: z.infer<typeof formSchema> & { coordinates?: { lat: number; lng: number } }) => void;
}

export function RecordingForm({ onSubmit }: RecordingFormProps) {
  const [fileName, setFileName] = useState<string>('');
  const [imageName, setImageName] = useState<string>('');
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number } | undefined>(undefined);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      category: '',
      location: '',
      description: '',
      tags: '',
      contributorName: '',
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      form.setValue('audioFile', file);
      form.trigger('audioFile');
    }
  };

  const handleRecordingComplete = (file: File) => {
    setFileName(file.name);
    form.setValue('audioFile', file);
    form.trigger('audioFile');
  };

  const handleImageComplete = (file: File) => {
    setImageName(file.name);
    form.setValue('imageFile', file);
  };

  const handleCoordinatesChange = useCallback((coords: { lat: number; lng: number } | undefined) => {
    setCoordinates(coords);
  }, []);

  const handleFormSubmit = (data: z.infer<typeof formSchema>) => {
    onSubmit({ ...data, coordinates });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="audioFile"
          render={({ field: { value, onChange, ...field } }) => (
            <FormItem>
              <FormLabel>Audio Recording</FormLabel>
              <FormControl>
                <div className="flex flex-col gap-4">
                  <AudioRecorder onRecordingComplete={handleRecordingComplete} />
                  
                  <div className="relative flex items-center">
                    <div className="flex-grow border-t border-border"></div>
                    <span className="mx-4 flex-shrink text-sm text-muted-foreground">or</span>
                    <div className="flex-grow border-t border-border"></div>
                  </div>

                  <Button type="button" variant="outline" className="w-full" asChild>
                    <label htmlFor="audio-upload" className="cursor-pointer">
                      <Upload className="mr-2 h-4 w-4" />
                      Upload Audio File
                      <input
                        id="audio-upload"
                        type="file"
                        accept="audio/mp3,audio/mpeg,audio/wav,audio/ogg,audio/webm"
                        className="hidden"
                        onChange={handleFileChange}
                        {...field}
                      />
                    </label>
                  </Button>
                  
                  {fileName && <p className="text-sm text-muted-foreground">Selected: {fileName}</p>}
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="imageFile"
          render={({ field: { value, onChange, ...field } }) => (
            <FormItem>
              <FormLabel>Image (Optional)</FormLabel>
              <FormControl>
                <div className="flex flex-col gap-4">
                  <ImageCapture onImageComplete={handleImageComplete} />
                  {imageName && <p className="text-sm text-muted-foreground">Selected: {imageName}</p>}
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Sound Category</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {SOUND_CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Location</FormLabel>
              <FormControl>
                <div className="space-y-3">
                  <Input placeholder="e.g., Central Park, New York" {...field} />
                  <LocationCapture onCoordinatesChange={handleCoordinatesChange} />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea placeholder="Describe the sound and environment..." className="min-h-24" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="tags"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tags (Optional)</FormLabel>
              <FormControl>
                <Input placeholder="e.g., morning, peaceful, rain" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="contributorName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Your Name</FormLabel>
              <FormControl>
                <Input placeholder="Your name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full">
          Submit Recording
        </Button>
      </form>
    </Form>
  );
}
