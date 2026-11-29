export interface CurrentPlaying {
  artist: string ;
  album: string;
  durationMs: number;
  progressMs: number;
  track: string;
  image: string;
  trackUri: string;
  playing: boolean;
  albumUri: string;
}