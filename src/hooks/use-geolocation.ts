// Custom hook for geolocation capture from URL params or device GPS

import { useState, useEffect } from 'react';

export interface Coordinates {
  lat: number;
  lng: number;
  source: 'url' | 'gps' | 'none';
}

export function useGeolocation() {
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const captureCoordinates = async () => {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const latParam = urlParams.get('lat') || urlParams.get('latitude');
        const lngParam = urlParams.get('lng') || urlParams.get('lon') || urlParams.get('longitude');

        if (latParam && lngParam) {
          const lat = parseFloat(latParam);
          const lng = parseFloat(lngParam);

          if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
            setCoordinates({ lat, lng, source: 'url' });
            setIsLoading(false);
            return;
          }
        }

        if ('geolocation' in navigator) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              setCoordinates({
                lat: position.coords.latitude,
                lng: position.coords.longitude,
                source: 'gps',
              });
              setIsLoading(false);
            },
            (err) => {
              console.error('Geolocation error:', err);
              setError(err.message);
              setCoordinates({ lat: 0, lng: 0, source: 'none' });
              setIsLoading(false);
            },
            {
              enableHighAccuracy: true,
              timeout: 10000,
              maximumAge: 0,
            }
          );
        } else {
          setError('Geolocation not supported');
          setCoordinates({ lat: 0, lng: 0, source: 'none' });
          setIsLoading(false);
        }
      } catch (err) {
        console.error('Coordinate capture error:', err);
        setError('Failed to capture coordinates');
        setCoordinates({ lat: 0, lng: 0, source: 'none' });
        setIsLoading(false);
      }
    };

    captureCoordinates();
  }, []);

  const requestGeolocation = (): Promise<Coordinates> => {
    return new Promise((resolve, reject) => {
      if ('geolocation' in navigator) {
        setIsLoading(true);
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const coords: Coordinates = {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
              source: 'gps',
            };
            setCoordinates(coords);
            setError(null);
            setIsLoading(false);
            resolve(coords);
          },
          (err) => {
            console.error('Geolocation error:', err);
            setError(err.message);
            setIsLoading(false);
            reject(err);
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0,
          }
        );
      } else {
        const error = 'Geolocation not supported';
        setError(error);
        reject(new Error(error));
      }
    });
  };

  return {
    coordinates,
    isLoading,
    error,
    requestGeolocation,
  };
}
