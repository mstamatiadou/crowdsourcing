// Mock data structure for environmental sound recordings

export interface Recording {
  id: string;
  audioUrl: string;
  imageUrl?: string;
  category: string;
  location: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
  description: string;
  tags: string[];
  duration: number;
  submittedDate: string;
  contributorName: string;
}

export const SOUND_CATEGORIES = [
  'birds',
  'traffic',
  'nature',
  'weather',
  'urban',
  'wildlife',
  'water',
  'other',
] as const;

export type SoundCategory = (typeof SOUND_CATEGORIES)[number];
