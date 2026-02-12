// Mock database for environmental sound recordings

import { Recording } from '@/types/recording';

let recordings: Recording[] = [];

export const addRecording = (recording: Omit<Recording, 'id' | 'submittedDate'>): Recording => {
  const newRecording: Recording = {
    ...recording,
    id: crypto.randomUUID(),
    submittedDate: new Date().toISOString(),
  };
  recordings.push(newRecording);
  return newRecording;
};

export const getRecordings = (): Recording[] => {
  return recordings;
};

export const getRecordingById = (id: string): Recording | undefined => {
  return recordings.find((r) => r.id === id);
};
