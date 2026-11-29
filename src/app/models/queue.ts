import { Track } from "./track";

export interface Queue {
  currentlyPlaying?: Track;
  queue: Track[];
}