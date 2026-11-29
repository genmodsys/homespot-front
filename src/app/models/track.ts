export interface Track {
  uri: string;
  name: string;
  artist: string;
  album: string;
  durationMs: number;
  image: string;
  discNumber: number;
  trackNumber: number;
  rating?: number; // Optional property for rating
}