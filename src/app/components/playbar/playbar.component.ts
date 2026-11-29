import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { EMPTY, interval, Subject } from 'rxjs';
import { AlbumService } from '../../services/album.service';
import { AuthService } from '../../services/auth.service';
import { CurrentPlaying } from '../../models/current';
import { TimePipe } from '../../pipes/time.pipe';

import { startWith, switchMap, takeUntil, filter, catchError } from 'rxjs/operators';
import { fromEvent, merge } from 'rxjs';

@Component({
  selector: 'app-playbar',
  standalone: true,
  imports: [CommonModule, TimePipe],
  templateUrl: './playbar.component.html',
  styleUrls: ['./playbar.component.css']
})

export class PlaybarComponent implements OnInit, OnDestroy {



  current: CurrentPlaying = {
    artist: '',
    album: '',
    durationMs: 0,
    progressMs: 0,
    track: '',
    image: '',
    trackUri: '',
    playing: false,
    albumUri: ''
  };

  private destroy$ = new Subject<void>();

  constructor(private http: HttpClient, private albumService: AlbumService) { }

  ngOnInit() {

    const visibility$ = fromEvent(document, 'visibilitychange').pipe(
      filter(() => !document.hidden)
    );

    merge(
      interval(1000),
      visibility$
    )
      .pipe(
        startWith(0),
        takeUntil(this.destroy$),
        switchMap(() =>
          this.http.get<CurrentPlaying>(
            `${AuthService.baseUrl}/sp/status`,
            { withCredentials: true }
          ).pipe(
            catchError(err => {
              console.error(err);
              return EMPTY;
            })
          )
        )
      ).subscribe({ next: data => this.update(data),
        error: err => console.error('Fehler bei Status-Abfrage', err)
       });
  }
  
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onRangeInput($event: InputEvent) {
    const inputElement = $event.target as HTMLInputElement;
    const newValue = parseInt(inputElement.value, 10);
    this.albumService.seek(newValue).subscribe({
      next: () => this.current.progressMs = newValue,
      error: (err) => console.error('Error seeking:', err)
    });

  }

  selectAlbum() {
    const albumUri = this.current?.albumUri;
    if (albumUri) {
      this.albumService.setSelectedAlbumUri(albumUri);
    }
  }

  oldTrackUri: string | null = null;
  update(data: CurrentPlaying) {

    data ? this.current = data : console.log('No data received for current playing status');
    if (this.current?.trackUri !== this.oldTrackUri) {
      this.oldTrackUri = this.current?.trackUri;
      this.albumService.setCurrentTrack(this.current?.trackUri);
    }
  }

  status(): void {
    this.albumService.currentPlaying().subscribe({
      next: (data: CurrentPlaying) => this.current = data,
      error: (err) => console.error('Fehler bei Status-Abfrage', err)
    });
  }


  pause() {
    this.albumService.pause().subscribe();
  }

  play() {
    this.albumService.play().subscribe();
  }

  next() {
    this.albumService.next().subscribe();
  }

  previous() {
    this.albumService.previous().subscribe();
  }
}
