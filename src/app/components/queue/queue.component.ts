import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AlbumService } from '../../services/album.service';
import { Queue } from '../../models/queue';

import { Track } from '../../models/track';
import { TimePipe } from '../../pipes/time.pipe';

@Component({
  selector: 'app-queue',
  imports: [CommonModule, TimePipe],
  templateUrl: './queue.component.html',
  styleUrl: './queue.component.css'
})
export class QueueComponent {
  queue: Track[] = [];

  constructor(private albumService: AlbumService) {
  }

  currentTrackUri: string | null = null;

  // oldTrackUri is used to track the previous track URI to detect changes
  // oldTrackUri: string | null = null;
  ngOnInit(): void {

    this.albumService.currentTrack$.subscribe(uri => {
      this.currentTrackUri = uri;
      this.loadQueue();
    });

  }

  loadQueue(): void {
    this.albumService.getQueue().subscribe({
      next: queue => {
        this.queue = queue;
      },
      error: err => {
        console.error('Could not load queue', err);
      }
    });
  }
  play(track: Track): void {
    this.albumService.playTrack(track.uri).subscribe({
      error: err => console.error('Could not play track', err)
    });
  }

}
