export interface Album {
  id: number;
  artist: string;
  album: string;
  cover: string;
  uri: string;
  releaseDate: string;
  copyright: string;
  addedAt: string;
  rating: number;
  inlibrary: boolean;
  genre: string | null;
}
