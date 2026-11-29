export interface PlaybackSchedule {
  id: number;
  dayOfWeek: string;
  time: string;
  active: boolean;
  albumUri: string | null;
}