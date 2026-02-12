// Component to display and capture location coordinates

'use client';

import { useEffect } from 'react';
import { useGeolocation } from '@/hooks/use-geolocation';
import { Button } from '@/components/ui/button';
import { MapPin, Loader2, Navigation } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface LocationCaptureProps {
  onCoordinatesChange: (coordinates: { lat: number; lng: number } | undefined) => void;
}

export function LocationCapture({ onCoordinatesChange }: LocationCaptureProps) {
  const { coordinates, isLoading, error, requestGeolocation } = useGeolocation();
  const { toast } = useToast();

  useEffect(() => {
    if (coordinates && coordinates.source !== 'none') {
      onCoordinatesChange({ lat: coordinates.lat, lng: coordinates.lng });
    } else if (coordinates && coordinates.source === 'none') {
      onCoordinatesChange(undefined);
    }
  }, [coordinates, onCoordinatesChange]);

  const handleRequestLocation = async () => {
    try {
      const coords = await requestGeolocation();
      toast({
        title: 'Location captured',
        description: `Lat: ${coords.lat.toFixed(6)}, Lng: ${coords.lng.toFixed(6)}`,
      });
    } catch (err) {
      toast({
        title: 'Location error',
        description: 'Failed to access device location. Please enable location permissions.',
        variant: 'destructive',
      });
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-lg border bg-muted/50 p-3 flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span>Detecting location...</span>
      </div>
    );
  }

  if (coordinates && coordinates.source !== 'none') {
    return (
      <div className="space-y-2">
        <div className="rounded-lg border bg-muted/50 p-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2 flex-1">
              <MapPin className="h-4 w-4 mt-0.5 text-primary shrink-0" />
              <div className="text-sm space-y-1">
                <div className="font-medium">
                  {coordinates.lat.toFixed(6)}, {coordinates.lng.toFixed(6)}
                </div>
                <div className="text-xs text-muted-foreground">
                  {coordinates.source === 'url' ? 'From map link' : 'From device GPS'}
                </div>
              </div>
            </div>
            {coordinates.source === 'url' && (
              <Button type="button" variant="ghost" size="sm" onClick={handleRequestLocation}>
                <Navigation className="h-3 w-3 mr-1" />
                Update
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-2">
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3">
          <div className="flex items-start gap-2">
            <MapPin className="h-4 w-4 mt-0.5 text-destructive shrink-0" />
            <div className="text-sm space-y-2 flex-1">
              <div className="text-destructive">Location not available</div>
              <Button type="button" variant="outline" size="sm" onClick={handleRequestLocation} className="w-full">
                <Navigation className="h-3 w-3 mr-2" />
                Grant Location Access
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
